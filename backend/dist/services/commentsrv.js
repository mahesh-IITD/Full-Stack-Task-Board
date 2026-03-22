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
exports.listTaskComments = exports.deleteOwnComment = exports.updateOwnComment = exports.createComment = exports.extractMentions = exports.htmlToPlainText = exports.sanitizeRichText = void 0;
const db_server_1 = require("../utils/db.server");
const NotificationService = __importStar(require("./notificationsrv"));
const mentionRegex = /@([a-zA-Z0-9_]+)/g;
const sanitizeRichText = (input) => {
    let value = input;
    value = value.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '');
    value = value.replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, '');
    value = value.replace(/\son\w+=("[^"]*"|'[^']*'|[^\s>]+)/gi, '');
    value = value.replace(/javascript:/gi, '');
    return value.trim();
};
exports.sanitizeRichText = sanitizeRichText;
const htmlToPlainText = (input) => {
    return input.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
};
exports.htmlToPlainText = htmlToPlainText;
const extractMentions = (text) => {
    const mentions = [];
    let match;
    while ((match = mentionRegex.exec(text)) !== null) {
        mentions.push(match[1]);
    }
    return [...new Set(mentions)];
};
exports.extractMentions = extractMentions;
const createCommentHistory = (taskId, action, oldAction, newAction, actorId) => __awaiter(void 0, void 0, void 0, function* () {
    yield db_server_1.db.taskHistory.create({
        data: {
            taskId,
            action,
            oldAction,
            newAction,
            actorId,
        },
    });
});
const createComment = (data) => __awaiter(void 0, void 0, void 0, function* () {
    const sanitizedComment = (0, exports.sanitizeRichText)(data.comment);
    if (!sanitizedComment) {
        throw new Error('Comment cannot be empty');
    }
    const created = yield db_server_1.db.comment.create({
        data: Object.assign(Object.assign({}, data), { comment: sanitizedComment }),
        include: {
            user: {
                select: {
                    id: true,
                    username: true,
                    email: true,
                },
            },
        },
    });
    yield createCommentHistory(created.taskId, "Comment_Added", undefined, created.comment, created.userId);
    const mentions = (0, exports.extractMentions)((0, exports.htmlToPlainText)(created.comment));
    if (mentions.length) {
        const users = yield db_server_1.db.user.findMany({
            where: { username: { in: mentions } },
            select: { id: true },
        });
        yield Promise.all(users
            .filter((user) => user.id !== created.userId)
            .map((user) => NotificationService.createNotification(user.id, `You mentioned in comment on task #${created.taskId}`)));
    }
    const task = yield db_server_1.db.task.findUnique({ where: { id: created.taskId } });
    if ((task === null || task === void 0 ? void 0 : task.assigneeId) && task.assigneeId !== created.userId) {
        yield NotificationService.createNotification(task.assigneeId, `New Comment Added on Task: ${task.title}`);
    }
    return created;
});
exports.createComment = createComment;
const updateOwnComment = (id, userId, comment) => __awaiter(void 0, void 0, void 0, function* () {
    const sanitizedComment = (0, exports.sanitizeRichText)(comment);
    if (!sanitizedComment) {
        throw new Error('Comment cannot be empty');
    }
    const existing = yield db_server_1.db.comment.findUnique({ where: { id } });
    if (!existing) {
        throw new Error("No Comment Found");
    }
    if (existing.userId !== userId) {
        throw new Error("You Can Edit Your Comment");
    }
    const updated = yield db_server_1.db.comment.update({
        where: { id },
        data: { comment: sanitizedComment },
    });
    yield createCommentHistory(updated.taskId, "Comment_Edited", existing.comment, updated.comment, userId);
    return updated;
});
exports.updateOwnComment = updateOwnComment;
const deleteOwnComment = (id, userId) => __awaiter(void 0, void 0, void 0, function* () {
    const existing = yield db_server_1.db.comment.findUnique({ where: { id }, });
    if (!existing) {
        throw new Error("No Comment Found");
    }
    if (existing.userId !== userId) {
        throw new Error("You can delete your own comment");
    }
    yield db_server_1.db.comment.delete({ where: { id }, });
    yield createCommentHistory(existing.taskId, "COMMENT_DELETED", existing.comment, undefined, userId);
});
exports.deleteOwnComment = deleteOwnComment;
const listTaskComments = (taskId) => __awaiter(void 0, void 0, void 0, function* () {
    return db_server_1.db.comment.findMany({
        where: { taskId },
        include: {
            user: {
                select: {
                    id: true,
                    username: true,
                    email: true,
                    avatarUrl: true,
                },
            },
        },
        orderBy: { createdAt: "asc" },
    });
});
exports.listTaskComments = listTaskComments;
