import express from 'express';
import * as TaskController from '../controllers/task.controller';
import { protectUser } from '../middlewares/user-mware';

const router = express.Router();

// Acess : Public
// GET : Get List of all tasks on board
router.get('/board/:boardId', protectUser, TaskController.listTasks);

// Acess : Public
// GET : Get just one user by ID
router.get('/:id', TaskController.getTask);


// Acess : Public
// POST : Create a new task
router.post('/', TaskController.createTask);

// Acess : Private
// PUT : update task
router.put( '/:id', protectUser, TaskController.updateTask );

// Acess : Private
// DELETE : delete an user
// Params query : id
router.delete('/:id', protectUser, TaskController.deleteTask);

export default router;