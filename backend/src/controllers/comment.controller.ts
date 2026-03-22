import { NextFunction, Request, Response } from "express";
import * as CommentService from '../services/commentsrv';
import { sendBadRequestResponse, sendUnauthorizedResponse, sendSuccessNoDataResponse, sendSuccessResponse } from '../utils/responseHandler';

export const createComment = async (req: Request, res:Response, next: NextFunction) => {
    try {
        const { taskId, comment } = req.body;

        if (!taskId || !comment) {
            return sendBadRequestResponse(res, "TaskId and Comment are Required");
        }

        if (!req.user?.id) {
            return sendUnauthorizedResponse(res, "Unauthorized");
        }

        const createdComment = await CommentService.createComment({
        taskId: Number(taskId),
        comment,
        userId: req.user.id,
        });

        return sendSuccessResponse(res, createdComment, 201);
    } catch (error) {
        next(error);
    }
};

export const listTaskComments = async (req: Request, res:Response, next: NextFunction) => {
    try {
        const taskId = Number(req.params.taskId);

        if (Number.isNaN(taskId)) {
            return sendBadRequestResponse(res, "Invalid taskId");
        }

        const comments = await CommentService.listTaskComments(taskId);

        return sendSuccessResponse(res, comments);
    } catch (error) {
        next(error);
    }
};

export const updateComment = async (req: Request, res:Response, next: NextFunction) => {
    try {
        const commentId = Number(req.params.commentId);
        const { comment } = req.body;

        if (Number.isNaN(commentId) || !comment) {
            return sendBadRequestResponse( res,"commentId and comment are required");
        }
        if (!req.user?.id) {
            return sendUnauthorizedResponse(res, "Unauthorized");
        }
        const updated = await CommentService.updateOwnComment(
        commentId,
        req.user.id,
        comment
        );

        return sendSuccessResponse(res, updated);
    } catch (error) {
        next(error);
    }
};


export const deleteComment = async (req: Request, res:Response, next: NextFunction) => {
    try {
        const commentId = Number(req.params.commentId);

        if (Number.isNaN(commentId)) {
            return sendBadRequestResponse(res, "Invalid commentId");
        }

        if (!req.user?.id) {
            return sendUnauthorizedResponse(res, "Unauthorized");
        }

        await CommentService.deleteOwnComment(commentId, req.user.id);

        return sendSuccessNoDataResponse(res, "Comment deleted");
    } catch (error) {
        next(error);
    }
};

