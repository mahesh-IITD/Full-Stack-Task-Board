"use strict";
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
exports.deleteUserByID = exports.updateRefreshTokenHash = exports.updateUserByID = exports.createUser = exports.getUserAuthByID = exports.getUserByID = exports.getUserByUsername = exports.getUserByEmail = exports.getAllUsers = void 0;
const db_server_1 = require("../utils/db.server");
const getAllUsers = () => __awaiter(void 0, void 0, void 0, function* () {
    return db_server_1.db.user.findMany({
        select: {
            id: true,
            username: true,
            email: true,
            avatarUrl: true,
            globalRole: true,
            createdAt: true,
            updatedAt: true,
        },
    });
});
exports.getAllUsers = getAllUsers;
const getUserByEmail = (email) => __awaiter(void 0, void 0, void 0, function* () {
    return db_server_1.db.user.findUnique({
        where: {
            email: email,
        },
        select: {
            id: true,
            username: true,
            email: true,
            password: true,
            globalRole: true,
            refreshTokenHash: true,
        },
    });
});
exports.getUserByEmail = getUserByEmail;
const getUserByUsername = (username) => __awaiter(void 0, void 0, void 0, function* () {
    return db_server_1.db.user.findUnique({
        where: {
            username: username,
        },
        select: {
            id: true,
            username: true,
            email: true,
            password: true,
            globalRole: true,
            refreshTokenHash: true,
        },
    });
});
exports.getUserByUsername = getUserByUsername;
const getUserByID = (id) => __awaiter(void 0, void 0, void 0, function* () {
    return db_server_1.db.user.findUnique({
        where: { id },
        select: {
            id: true,
            username: true,
            email: true,
            avatarUrl: true,
            globalRole: true,
        },
    });
});
exports.getUserByID = getUserByID;
const getUserAuthByID = (id) => __awaiter(void 0, void 0, void 0, function* () {
    return db_server_1.db.user.findUnique({
        where: { id },
        select: {
            id: true,
            refreshTokenHash: true,
        },
    });
});
exports.getUserAuthByID = getUserAuthByID;
const createUser = (data) => __awaiter(void 0, void 0, void 0, function* () {
    return db_server_1.db.user.create({
        data,
        select: {
            id: true,
            username: true,
            email: true,
            avatarUrl: true,
            globalRole: true,
        },
    });
});
exports.createUser = createUser;
const updateUserByID = (id, data) => __awaiter(void 0, void 0, void 0, function* () {
    return db_server_1.db.user.update({
        where: { id },
        data,
        select: {
            id: true,
            username: true,
            email: true,
            avatarUrl: true,
            globalRole: true,
        },
    });
});
exports.updateUserByID = updateUserByID;
const updateRefreshTokenHash = (id, refreshTokenHash) => __awaiter(void 0, void 0, void 0, function* () {
    return db_server_1.db.user.update({
        where: { id },
        data: { refreshTokenHash },
    });
});
exports.updateRefreshTokenHash = updateRefreshTokenHash;
const deleteUserByID = (id) => __awaiter(void 0, void 0, void 0, function* () {
    return db_server_1.db.user.delete({
        where: { id },
    });
});
exports.deleteUserByID = deleteUserByID;
