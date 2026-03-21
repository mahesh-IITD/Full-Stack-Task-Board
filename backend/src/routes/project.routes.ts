import express from 'express';
import * as ProjectController from '../controllers/project.controller';
import { protectUser } from '../middlewares/user-mware';

const router = express.Router();

// // Acess : Public
// // GET : Get List of all tasks on board
// router.get('/board/:boardId', protectUser, TaskController.listTasks);


// Acess : Public
// POST : Create a new board
router.post('/', ProjectController.createProject);

// Acess : Private
// GET : Get just one user by ID
// router.get('/project/:projectId', protectUser, BoardController.getBoards);

// Acess : Private
// PUT : update task
//router.put( '/:id', protectUser, TaskController.updateTask );

// Acess : Private
// DELETE : delete an user
// Params query : id
//router.delete('/:id', protectUser, TaskController.deleteTask);

export default router;