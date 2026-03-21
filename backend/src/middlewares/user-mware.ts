import { NextFunction, Request,Response } from 'express';
import { sendUnauthorizedResponse } from '../utils/responseHandler';
import { verifyAccessToken } from '../utils/jwtHandler';
import * as UserService from '../services/usersrv';

const protectUser = async (request:Request, response:Response,next:NextFunction) => {
    const allCookies = request.cookies;
    const token = allCookies.accessToken || allCookies.jwt;
    if(token) {
        try{
            const decoded= verifyAccessToken(token);
            const userId = Number(decoded.id);
            if (Number.isNaN(userId)) {
                return sendUnauthorizedResponse(response, 'Unauthorized - invalid token payload');
            }
            const adminUser = await UserService.getUserByID(userId);
            if (adminUser?.username){
                request.user = adminUser;
            }
            next();
        } catch(error:any){
            next(error);
        }
    } else{
        return sendUnauthorizedResponse(response, 'Unauthorized - you need to login');
    }
};

export {protectUser};