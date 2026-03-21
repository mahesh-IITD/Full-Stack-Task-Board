import { Request, Response, NextFunction } from 'express';
import * as UserService from '../services/usersrv';
import { sendBadRequestResponse, sendNotFoundResponse, sendSuccessNoDataResponse, sendSuccessResponse } from '../utils/responseHandler';
import { hashPassword } from '../utils/bcryptHandler';

export const createUser = async (req:Request, res:Response, next:NextFunction) => {
    try {
        const {username, email, password} = req.body;

        const hashedPassword = await hashPassword(password);

        const user = await UserService.createUser({
            username,
            email,
            password: hashedPassword,
    });
        return sendSuccessResponse(res, user, 201);
    } catch (error) {
        next(error);
    }
};

export const validateUserData = (req: Request, res: Response, next: NextFunction) => {
  const {username, email, password} = req.body;

  if (!username || !email || !password){
    return sendBadRequestResponse(res, "Username, Email and Password are required 😀 ");
  }
  next();
};

export const listUsers = async (req:Request, res:Response, next:NextFunction) => {
    try {
        const users = await UserService.getAllUsers();
        return sendSuccessResponse(res, users);
    } catch (error) {
        next(error);
    }
};

export const getUser = async (req:Request, res:Response, next:NextFunction) => {
    try {
        const id = parseInt(req.params.id as string, 10);

        const user = await UserService.getUserByID(id);

        if(!user) {
            return sendNotFoundResponse(res, "User Not FOUND 🙂");
        }
        return sendSuccessResponse(res, user);
    } catch (error) {
        next(error);
    }
};

export const updateUser = async (req:Request, res:Response, next:NextFunction) => {
    try {
        const id = parseInt(req.params.id as string, 10);
        const data = req.body;

        const updatedUser = await UserService.updateUserByID(id, data);

        return sendSuccessResponse(res, updatedUser);
    } catch (error) {
        next(error);
    }
};

export const deleteUser = async (req:Request, res:Response, next:NextFunction) => {
    try {
        const id = parseInt(req.params.id as string, 10);
 
        await UserService.deleteUserByID(id);

        return sendSuccessNoDataResponse(res, "User Deleted 😭");
    } catch (error) {
        next(error);
    }
};
