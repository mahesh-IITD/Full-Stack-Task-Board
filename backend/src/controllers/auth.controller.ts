import * as UserService from '../services/usersrv';
import {Request,Response,NextFunction} from 'express';
import { sendBadRequestResponse, sendSuccessNoDataResponse,sendSuccessResponse,sendUnauthorizedResponse } from '../utils/responseHandler';
import { comparePasswords, hashPassword} from '../utils/bcryptHandler';
import { generateToken } from '../utils/jwtHandler';

export const validateSignupData = (request: Request, response: Response, next: NextFunction) => {
    const { username, email, password } = request.body;
    if (!username || !email || !password) {
        return sendBadRequestResponse(response, 'Username, Email and Password are required 😀');
    }
    next();
};

export const validateLoginData = (request: Request, response: Response, next: NextFunction) => {
    const { email, password } = request.body;
    if (!email || !password) {
        return sendBadRequestResponse(response, 'Email and Password are required 😀');
    }
    next();
};

export const signup = async (request:Request, response:Response, next:NextFunction) => {

    try {
        const { username,password, email} = request.body;

        if(!username || !email || !password) { return sendUnauthorizedResponse(response, 'Please Fill All Data');}

        const existingUser = await UserService.getUserByEmail(email);
        if(existingUser) {
            return sendUnauthorizedResponse(response, "Email Exists");
        }

        const hashedPassword = await hashPassword(password);

        const user = await UserService.createUser({
            username, email, password: hashedPassword,
        });

        return sendSuccessResponse(response, user);
     } catch (error){
        next(error);
     }
};


export const login = async (request:Request, response:Response, next: NextFunction) => {
    try {
        const {email, password} = request.body;
        const user = await UserService.getUserByEmail(email);

        if(!user) {
            return sendUnauthorizedResponse(response, 'Credential Error');
        }

        const passwordCompare = await comparePasswords(password, user.password);

        if (passwordCompare){
            const token = generateToken({ id: user.id}, '30d');

            response.cookie('jwt', token, {
                httpOnly: true,
                secure: process.env.APP_ENV !== 'development',
                sameSite: 'strict',
                maxAge: 30*24*60*60*1000,
            });

            const responseData = {
                username: user.username,
                email: user.email,
            };
            return sendSuccessResponse(response, responseData);
        } else { return sendUnauthorizedResponse(response, 'Credential Error');}
    } catch (error:any) {
        next(error);
    }
};

export const logout = async (request:Request, response:Response, next:NextFunction) => {
    try{
        response.cookie("jwt", "", {
            httpOnly: true,
            expires: new Date(0),
        });
        return sendSuccessNoDataResponse(response, "Logout successful");
    }catch (error) {
        next(error);
    }
};


