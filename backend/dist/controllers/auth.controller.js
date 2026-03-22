"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logout = exports.login = exports.signup = exports.validateLoginData = exports.validateSignupData = exports.updateProfile = exports.getProfile = exports.refreshSession = void 0;
const UserService = __importStar(require("../services/usersrv"));
const responseHandler_1 = require("../utils/responseHandler");
const bcryptHandler_1 = require("../utils/bcryptHandler");
const jwtHandler_1 = require("../utils/jwtHandler");
const setAuthCookies = (res, accessToken, refreshToken) => {
    const cookieConfig = {
        httpOnly: true,
        secure: process.env.APP_ENV !== 'development',
        sameSite: 'strict',
    };
    res.cookie('accessToken', accessToken, Object.assign(Object.assign({}, cookieConfig), { maxAge: 15 * 60 * 1000 }));
    res.cookie('refreshToken', refreshToken, Object.assign(Object.assign({}, cookieConfig), { maxAge: 30 * 24 * 60 * 60 * 1000 }));
};
const clearAuthCookies = (res) => {
    res.cookie('accessToken', '', { httpOnly: true, expires: new Date(0) });
    res.cookie('refreshToken', '', { httpOnly: true, expires: new Date(0) });
    res.cookie('jwt', '', { httpOnly: true, expires: new Date(0) });
};
const refreshSession = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const refreshToken = (_a = req.cookies) === null || _a === void 0 ? void 0 : _a.refreshToken;
        if (!refreshToken) {
            return (0, responseHandler_1.sendUnauthorizedResponse)(res, 'Refresh token missing');
        }
        const decoded = (0, jwtHandler_1.verifyRefreshToken)(refreshToken);
        const user = yield UserService.getUserByID(decoded.id);
        const userAuth = yield UserService.getUserAuthByID(decoded.id);
        if (!user || !(userAuth === null || userAuth === void 0 ? void 0 : userAuth.refreshTokenHash)) {
            return (0, responseHandler_1.sendUnauthorizedResponse)(res, 'Invalid session');
        }
        const tokenMatches = yield (0, bcryptHandler_1.comparePasswords)(refreshToken, userAuth.refreshTokenHash);
        if (!tokenMatches) {
            return (0, responseHandler_1.sendUnauthorizedResponse)(res, 'Invalid session');
        }
        const newAccessToken = (0, jwtHandler_1.generateAccessToken)({ id: user.id });
        const newRefreshToken = (0, jwtHandler_1.generateRefreshToken)({ id: user.id });
        const newRefreshTokenHash = yield (0, bcryptHandler_1.hashPassword)(newRefreshToken);
        yield UserService.updateRefreshTokenHash(user.id, newRefreshTokenHash);
        setAuthCookies(res, newAccessToken, newRefreshToken);
        return (0, responseHandler_1.sendSuccessNoDataResponse)(res, 'Session refreshed');
    }
    catch (error) {
        next(error);
    }
});
exports.refreshSession = refreshSession;
const getProfile = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        if (!((_a = req.user) === null || _a === void 0 ? void 0 : _a.id)) {
            return (0, responseHandler_1.sendUnauthorizedResponse)(res, 'Unauthorized');
        }
        const profile = yield UserService.getUserByID(req.user.id);
        return (0, responseHandler_1.sendSuccessResponse)(res, profile);
    }
    catch (error) {
        next(error);
    }
});
exports.getProfile = getProfile;
const updateProfile = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        if (!((_a = req.user) === null || _a === void 0 ? void 0 : _a.id)) {
            return (0, responseHandler_1.sendUnauthorizedResponse)(res, 'Unauthorized');
        }
        const { username, email, avatarUrl } = req.body;
        const data = {};
        if (typeof username === 'string' && username.trim().length > 0) {
            data.username = username.trim();
        }
        if (typeof email === 'string' && email.trim().length > 0) {
            data.email = email.trim();
        }
        if (typeof avatarUrl === 'string') {
            data.avatarUrl = avatarUrl.trim();
        }
        if (Object.keys(data).length === 0) {
            return (0, responseHandler_1.sendBadRequestResponse)(res, 'At least one field is required');
        }
        const updatedProfile = yield UserService.updateUserByID(req.user.id, data);
        return (0, responseHandler_1.sendSuccessResponse)(res, updatedProfile);
    }
    catch (error) {
        next(error);
    }
});
exports.updateProfile = updateProfile;
const validateSignupData = (request, response, next) => {
    const { username, email, password } = request.body;
    if (!username || !email || !password) {
        return (0, responseHandler_1.sendBadRequestResponse)(response, 'Username, Email and Password are required 😀');
    }
    next();
};
exports.validateSignupData = validateSignupData;
const validateLoginData = (request, response, next) => {
    const { email, password } = request.body;
    if (!email || !password) {
        return (0, responseHandler_1.sendBadRequestResponse)(response, 'Email and Password are required 😀');
    }
    next();
};
exports.validateLoginData = validateLoginData;
const signup = (request, response, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { username, password, email } = request.body;
        if (!username || !email || !password) {
            return (0, responseHandler_1.sendUnauthorizedResponse)(response, 'Please Fill All Data');
        }
        const existingUser = yield UserService.getUserByEmail(email);
        if (existingUser) {
            return (0, responseHandler_1.sendUnauthorizedResponse)(response, "Email Exists");
        }
        const allUsers = yield UserService.getAllUsers();
        const defaultRole = allUsers.length === 0 ? 'GLOBAL_ADMIN' : 'USER';
        const hashedPassword = yield (0, bcryptHandler_1.hashPassword)(password);
        const user = yield UserService.createUser({
            username, email, password: hashedPassword, globalRole: defaultRole,
        });
        return (0, responseHandler_1.sendSuccessResponse)(response, user);
    }
    catch (error) {
        next(error);
    }
});
exports.signup = signup;
const login = (request, response, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { email, password } = request.body;
        const user = yield UserService.getUserByEmail(email);
        if (!user) {
            return (0, responseHandler_1.sendUnauthorizedResponse)(response, 'Credential Error');
        }
        const passwordCompare = yield (0, bcryptHandler_1.comparePasswords)(password, user.password);
        if (passwordCompare) {
            const accessToken = (0, jwtHandler_1.generateAccessToken)({ id: user.id });
            const refreshToken = (0, jwtHandler_1.generateRefreshToken)({ id: user.id });
            const refreshTokenHash = yield (0, bcryptHandler_1.hashPassword)(refreshToken);
            yield UserService.updateRefreshTokenHash(user.id, refreshTokenHash);
            setAuthCookies(response, accessToken, refreshToken);
            const responseData = {
                id: user.id,
                username: user.username,
                email: user.email,
                globalRole: user.globalRole,
            };
            return (0, responseHandler_1.sendSuccessResponse)(response, responseData);
        }
        else {
            return (0, responseHandler_1.sendUnauthorizedResponse)(response, 'Credential Error');
        }
    }
    catch (error) {
        next(error);
    }
});
exports.login = login;
const logout = (request, response, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const userId = (_a = request.user) === null || _a === void 0 ? void 0 : _a.id;
        if (userId) {
            yield UserService.updateRefreshTokenHash(userId, null);
        }
        clearAuthCookies(response);
        return (0, responseHandler_1.sendSuccessNoDataResponse)(response, "Logout successful");
    }
    catch (error) {
        next(error);
    }
});
exports.logout = logout;
