import express from 'express';
import * as NotificationController from '../controllers/notification.controller';
import { protectUser } from '../middlewares/user-mware';

const router = express.Router();


// Acess : Private
// GET : get list of my notifications
router.get( '/', protectUser, NotificationController.listMyNotifications);

// Acess : Private
// PATCH : patch notifications mark as read
router.patch( '/:id/read', protectUser, NotificationController.markAsRead);

// Acess : Private
// DELETE : remove a notification
router.delete( '/:id', protectUser, NotificationController.removeNotification);

export default router;