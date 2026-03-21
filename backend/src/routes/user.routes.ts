import {Router} from 'express';
import * as UserController from '../controllers/user.controller'
import { protectUser } from '../middlewares/user-mware';
const router = express.Router();

router.post('/signup', UserController.validateSignupData, UserController.signup);

router.post('/login', UserController.validateLoginData, UserController.login);

router.post('/logout', protectUser, UserController.logout)

export default router;