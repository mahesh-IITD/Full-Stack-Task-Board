import express from 'express';
import * as UserController from '../controllers/user.controller';
import { protectUser } from '../middlewares/user-mware';
import { requireGlobalAdmin } from '../middlewares/rbac';

const router = express.Router();

// Acess : Public
// GET : Get List of all users
router.get('/', protectUser, requireGlobalAdmin, UserController.listUsers);

// Acess : Public
// GET : Get just one user by ID
router.get('/:id', protectUser, UserController.getUser);


// Acess : Private
// POST : Create a new user(Signup)
router.post('/', protectUser, requireGlobalAdmin, UserController.validateUserData, UserController.createUser);

// Acess : Private
// PUT : update an user
router.put( '/:id', protectUser, requireGlobalAdmin, UserController.updateUser );

// Acess : Private
// DELETE : delete an user
// Params query : id
router.delete('/:id', protectUser, requireGlobalAdmin, UserController.deleteUser);

export default router;