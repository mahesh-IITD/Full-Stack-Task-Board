import {Router} from 'express';

import{getAllUser} from "../controllers/userController";

const userRouter = Router()

userRouter.get('/', getAllUser);

export default userRouter;