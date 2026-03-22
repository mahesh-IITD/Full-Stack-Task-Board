import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import {Request,Response,NextFunction} from 'express';
import {z} from 'zod';
import { JsonWebTokenError } from 'jsonwebtoken';
import { sendBadRequestResponse, sendErrorResponse, sendValidationError } from '../utils/responseHandler';

export const errorHandler = (error:any, request:Request, response:Response, next:NextFunction) => {
    //log on to the error stack for debugging purposes

    //handle zod error
    if (error instanceof z.ZodError) {
        const errors = error.errors.map((e:any)=>e.message) as string[];
        return sendValidationError(response,'Validation Error', errors);
    }

    //handle prisma error
    if(error instanceof PrismaClientKnownRequestError){
        const message = process.env.APP_ENV == 'development'
            ? `Prisma Error Occured: ${error.message}`
            : 'Error occured';
        return sendBadRequestResponse(response, message);
    }

    //handle jwt error
    if(error instanceof JsonWebTokenError) {
        const message = process.env.APP_ENV == 'development'
            ? `Jwt Error Occured: ${error.message}`
            : 'Error occured';
        return sendBadRequestResponse(response, message);
    }

    //handle different types of errors
    const message = process.env.APP_ENV == 'development'
        ? (error?.message || 'Unknown error')
        : 'Internal Server Error';
    return sendBadRequestResponse(response, message);
}
