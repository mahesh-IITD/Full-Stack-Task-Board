import express from 'express';
import * as CommentController from '../controllers/comment.controller';
import { protectUser } from '../middlewares/user-mware';

const router = express.Router();


// Acess : Private
// GET : get list of Task Comments
router.get( '/task/:taskId', protectUser, CommentController.listTaskComments);

// Acess : Private
// POST : create comment
router.post( '/', protectUser, CommentController.createComment);

// Acess : Private
// PUT : update comment
router.put( '/:commentId', protectUser, CommentController.updateComment);

// Acess : Private
// DELETE: delete comment
router.delete( '/:commentId', protectUser, CommentController.deleteComment);


export default router;