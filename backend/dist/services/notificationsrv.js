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
exports.deleteNotification = exports.markNotificationAsRead = exports.listNotifications = exports.createNotification = void 0;
const db_server_1 = require("../utils/db.server");
const createNotification = (userId, message) => __awaiter(void 0, void 0, void 0, function* () {
    return db_server_1.db.notification.create({
        data: {
            userId,
            message,
        },
    });
});
exports.createNotification = createNotification;
const listNotifications = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    return db_server_1.db.notification.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
    });
});
exports.listNotifications = listNotifications;
const markNotificationAsRead = (id, userId) => __awaiter(void 0, void 0, void 0, function* () {
    const notification = yield db_server_1.db.notification.findFirst({
        where: {
            id,
            userId
        },
    });
    if (!notification) {
        throw new Error("Notification not Found🙃");
    }
    return db_server_1.db.notification.update({
        where: { id },
        data: {
            isRead: true,
            readAt: new Date(),
        },
    });
});
exports.markNotificationAsRead = markNotificationAsRead;
const deleteNotification = (id, userId) => __awaiter(void 0, void 0, void 0, function* () {
    const notification = yield db_server_1.db.notification.findFirst({
        where: {
            id,
            userId,
        },
    });
    if (!notification) {
        throw new Error('Notification not Found🙃');
    }
    yield db_server_1.db.notification.delete({
        where: { id },
    });
});
exports.deleteNotification = deleteNotification;
