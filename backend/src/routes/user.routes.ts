import express from 'express';
import * as UserController from '../controllers/user.controller';
import { protectUser } from '../middlewares/user-mware';

const router = express.Router();

// Acess : Public
// GET : Get List of all users
router.get('/', UserController.listUsers);

// Acess : Public
// GET : Get just one user by ID
router.get('/:id', UserController.getUser);


// Acess : Private
// POST : Create a new user(Signup)
router.post('/', UserController.validateUserData, UserController.createUser);

// Acess : Private
// PUT : update an user
router.put( '/:id', protectUser, UserController.updateUser );

// Acess : Private
// DELETE : delete an user
// Params query : id
router.delete('/:id', protectUser, UserController.deleteUser);

export default router;