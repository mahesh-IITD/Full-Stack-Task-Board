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
exports.deleteComment = exports.updateComment = exports.listTaskComments = exports.createComment = void 0;
const CommentService = __importStar(require("../services/commentsrv"));
const responseHandler_1 = require("../utils/responseHandler");
const createComment = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { taskId, comment } = req.body;
        if (!taskId || !comment) {
            return (0, responseHandler_1.sendBadRequestResponse)(res, "TaskId and Comment are Required");
        }
        if (!((_a = req.user) === null || _a === void 0 ? void 0 : _a.id)) {
            return (0, responseHandler_1.sendUnauthorizedResponse)(res, "Unauthorized");
        }
        const createdComment = yield CommentService.createComment({
            taskId: Number(taskId),
            comment,
            userId: req.user.id,
        });
        return (0, responseHandler_1.sendSuccessResponse)(res, createdComment, 201);
    }
    catch (error) {
        next(error);
    }
});
exports.createComment = createComment;
const listTaskComments = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const taskId = Number(req.params.taskId);
        if (Number.isNaN(taskId)) {
            return (0, responseHandler_1.sendBadRequestResponse)(res, "Invalid taskId");
        }
        const comments = yield CommentService.listTaskComments(taskId);
        return (0, responseHandler_1.sendSuccessResponse)(res, comments);
    }
    catch (error) {
        next(error);
    }
});
exports.listTaskComments = listTaskComments;
const updateComment = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const commentId = Number(req.params.commentId);
        const { comment } = req.body;
        if (Number.isNaN(commentId) || !comment) {
            return (0, responseHandler_1.sendBadRequestResponse)(res, "commentId and comment are required");
        }
        if (!((_a = req.user) === null || _a === void 0 ? void 0 : _a.id)) {
            return (0, responseHandler_1.sendUnauthorizedResponse)(res, "Unauthorized");
        }
        const updated = yield CommentService.updateOwnComment(commentId, req.user.id, comment);
        return (0, responseHandler_1.sendSuccessResponse)(res, updated);
    }
    catch (error) {
        next(error);
    }
});
exports.updateComment = updateComment;
const deleteComment = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const commentId = Number(req.params.commentId);
        if (Number.isNaN(commentId)) {
            return (0, responseHandler_1.sendBadRequestResponse)(res, "Invalid commentId");
        }
        if (!((_a = req.user) === null || _a === void 0 ? void 0 : _a.id)) {
            return (0, responseHandler_1.sendUnauthorizedResponse)(res, "Unauthorized");
        }
        yield CommentService.deleteOwnComment(commentId, req.user.id);
        return (0, responseHandler_1.sendSuccessNoDataResponse)(res, "Comment deleted");
    }
    catch (error) {
        next(error);
    }
});
exports.deleteComment = deleteComment;
