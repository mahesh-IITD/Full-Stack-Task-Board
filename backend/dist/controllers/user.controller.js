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
exports.deleteUser = exports.updateUser = exports.getUser = exports.listUsers = exports.validateUserData = exports.createUser = void 0;
const UserService = __importStar(require("../services/usersrv"));
const responseHandler_1 = require("../utils/responseHandler");
const bcryptHandler_1 = require("../utils/bcryptHandler");
const createUser = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { username, email, password } = req.body;
        const hashedPassword = yield (0, bcryptHandler_1.hashPassword)(password);
        const user = yield UserService.createUser({
            username,
            email,
            password: hashedPassword,
        });
        return (0, responseHandler_1.sendSuccessResponse)(res, user, 201);
    }
    catch (error) {
        next(error);
    }
});
exports.createUser = createUser;
const validateUserData = (req, res, next) => {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
        return (0, responseHandler_1.sendBadRequestResponse)(res, "Username, Email and Password are required 😀 ");
    }
    next();
};
exports.validateUserData = validateUserData;
const listUsers = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const users = yield UserService.getAllUsers();
        return (0, responseHandler_1.sendSuccessResponse)(res, users);
    }
    catch (error) {
        next(error);
    }
});
exports.listUsers = listUsers;
const getUser = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = parseInt(req.params.id, 10);
        const user = yield UserService.getUserByID(id);
        if (!user) {
            return (0, responseHandler_1.sendNotFoundResponse)(res, "User Not FOUND 🙂");
        }
        return (0, responseHandler_1.sendSuccessResponse)(res, user);
    }
    catch (error) {
        next(error);
    }
});
exports.getUser = getUser;
const updateUser = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = parseInt(req.params.id, 10);
        const data = req.body;
        const updatedUser = yield UserService.updateUserByID(id, data);
        return (0, responseHandler_1.sendSuccessResponse)(res, updatedUser);
    }
    catch (error) {
        next(error);
    }
});
exports.updateUser = updateUser;
const deleteUser = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = parseInt(req.params.id, 10);
        yield UserService.deleteUserByID(id);
        return (0, responseHandler_1.sendSuccessNoDataResponse)(res, "User Deleted 😭");
    }
    catch (error) {
        next(error);
    }
});
exports.deleteUser = deleteUser;
