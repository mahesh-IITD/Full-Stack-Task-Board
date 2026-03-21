import express from 'express';
import * as TaskController from '../controllers/task.controller';
import { protectUser } from '../middlewares/user-mware';
import { requireProjectRole } from '../middlewares/rbac';

const router = express.Router();

// Acess : Public
// GET : Get List of all tasks on board
router.get('/board/:boardId', protectUser, requireProjectRole('VIEWER'), TaskController.listTasks);

// Acess : Public
// GET : Get just one user by ID
router.get('/:id', protectUser, requireProjectRole('VIEWER'), TaskController.getTask);


// Acess : Public
// POST : Create a new task
router.post('/', protectUser, requireProjectRole('MEMBER'), TaskController.createTask);

// Acess : Private
// PUT : update task
router.put( '/:id', protectUser, requireProjectRole('MEMBER'), TaskController.updateTask );

// Acess : Private
// DELETE : delete an user
// Params query : id
router.delete('/:id', protectUser, requireProjectRole('MEMBER'), TaskController.deleteTask);

export default router;