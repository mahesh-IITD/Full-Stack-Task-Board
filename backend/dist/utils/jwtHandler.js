"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyRefreshToken = exports.verifyAccessToken = exports.generateRefreshToken = exports.generateAccessToken = exports.verifyToken = exports.generateToken = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const getJwtSecret = () => {
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
        throw new Error('JWT_SECRET is not configured');
    }
    return jwtSecret;
};
const generateToken = (payload, expiresIn) => {
    return jsonwebtoken_1.default.sign(payload, getJwtSecret(), { expiresIn });
};
exports.generateToken = generateToken;
const verifyToken = (token) => {
    return jsonwebtoken_1.default.verify(token, getJwtSecret());
};
exports.verifyToken = verifyToken;
const generateAccessToken = (payload) => {
    return (0, exports.generateToken)(payload, '15m');
};
exports.generateAccessToken = generateAccessToken;
const generateRefreshToken = (payload) => {
    return (0, exports.generateToken)(payload, '30d');
};
exports.generateRefreshToken = generateRefreshToken;
const verifyAccessToken = (token) => {
    return (0, exports.verifyToken)(token);
};
exports.verifyAccessToken = verifyAccessToken;
const verifyRefreshToken = (token) => {
    return (0, exports.verifyToken)(token);
};
exports.verifyRefreshToken = verifyRefreshToken;
