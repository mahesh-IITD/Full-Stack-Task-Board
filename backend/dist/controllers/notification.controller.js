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
exports.removeNotification = exports.markAsRead = exports.listMyNotifications = void 0;
const NotificationService = __importStar(require("../services/notificationsrv"));
const responseHandler_1 = require("../utils/responseHandler");
const listMyNotifications = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        if (!((_a = req.user) === null || _a === void 0 ? void 0 : _a.id)) {
            return (0, responseHandler_1.sendUnauthorizedResponse)(res, "Unauthorized");
        }
        const notifications = yield NotificationService.listNotifications(req.user.id);
        return (0, responseHandler_1.sendSuccessResponse)(res, notifications);
    }
    catch (error) {
        next(error);
    }
});
exports.listMyNotifications = listMyNotifications;
const markAsRead = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) {
            return (0, responseHandler_1.sendBadRequestResponse)(res, "Invalid notification Id");
        }
        if (!((_a = req.user) === null || _a === void 0 ? void 0 : _a.id)) {
            return (0, responseHandler_1.sendUnauthorizedResponse)(res, "Unauthorized");
        }
        const notification = yield NotificationService.markNotificationAsRead(id, req.user.id);
        return (0, responseHandler_1.sendSuccessResponse)(res, notification);
    }
    catch (error) {
        next(error);
    }
});
exports.markAsRead = markAsRead;
const removeNotification = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) {
            return (0, responseHandler_1.sendBadRequestResponse)(res, "Invalid notification Id");
        }
        if (!((_a = req.user) === null || _a === void 0 ? void 0 : _a.id)) {
            return (0, responseHandler_1.sendUnauthorizedResponse)(res, "Unauthorized");
        }
        yield NotificationService.deleteNotification(id, req.user.id);
        return (0, responseHandler_1.sendSuccessNoDataResponse)(res);
    }
    catch (error) {
        next(error);
    }
});
exports.removeNotification = removeNotification;
