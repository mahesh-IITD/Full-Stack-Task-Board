import { NextFunction, Request, Response } from "express";
import * as NotificationService from '../services/notificationsrv';
import { sendBadRequestResponse, sendUnauthorizedResponse, sendSuccessNoDataResponse, sendSuccessResponse } from '../utils/responseHandler';

export const listMyNotifications = async (req: Request, res:Response, next: NextFunction) => {
    try {
        if (!req.user?.id) {
            return sendUnauthorizedResponse(res, "Unauthorized");
        }

        const notifications = await NotificationService.listNotifications(req.user.id);
        return sendSuccessResponse(res, notifications);
    } catch (error) {
        next(error);
    }
};

export const markAsRead = async (req: Request, res:Response, next: NextFunction) => {
    try {
        const id = Number(req.params.id);

        if (Number.isNaN(id)) {
            return sendBadRequestResponse(res, "Invalid notification Id");
        }

        if (!req.user?.id) {
            return sendUnauthorizedResponse(res, "Unauthorized");
        }

        const notification = await NotificationService.markNotificationAsRead(id, req.user.id);

        return sendSuccessResponse(res, notification);
    } catch (error) {
        next(error);
    }
};

export const removeNotification = async (req: Request, res:Response, next: NextFunction) => {
    try {
        const id = Number(req.params.id);

        if (Number.isNaN(id)) {
            return sendBadRequestResponse(res, "Invalid notification Id");
        }

        if (!req.user?.id) {
            return sendUnauthorizedResponse(res, "Unauthorized");
        }

        await NotificationService.deleteNotification(id, req.user.id);

        return sendSuccessNoDataResponse(res);
    } catch (error) {
        next(error);
    }
};