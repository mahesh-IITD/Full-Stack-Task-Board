import * as UserService from '../services/usersrv';
import {Request,Response,NextFunction} from 'express';
import { sendBadRequestResponse, sendSuccessNoDataResponse,sendSuccessResponse,sendUnauthorizedResponse } from '../utils/responseHandler';
import { comparePasswords, hashPassword} from '../utils/bcryptHandler';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken} from '../utils/jwtHandler';

const setAuthCookies = (res:Response, accessToken: string, refreshToken: string) => {
  const cookieConfig = {
    httpOnly: true,
    secure: process.env.APP_ENV !== 'development',
    sameSite: 'strict' as const,
  };

  res.cookie('accessToken', accessToken, {
    ...cookieConfig,
    maxAge: 15 * 60 * 1000,
  });

  res.cookie('refreshToken', refreshToken, {
    ...cookieConfig,
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
}

const clearAuthCookies = (res:Response) => {
    res.cookie('accessToken', '', {httpOnly: true, expires: new Date(0)});
    res.cookie('refreshToken', '', {httpOnly: true, expires: new Date(0)});
    res.cookie('jwt', '', {httpOnly: true, expires: new Date(0)});
}

export const refreshSession = async ( req: Request, res: Response,next: NextFunction) => {
  try {
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      return sendUnauthorizedResponse(res, 'Refresh token missing');
    }

    const decoded: any = verifyRefreshToken(refreshToken);

    const user = await UserService.getUserByID(decoded.id);
    const userAuth = await UserService.getUserAuthByID(decoded.id);

    if (!user || !userAuth?.refreshTokenHash) {
      return sendUnauthorizedResponse(res, 'Invalid session');
    }

    const tokenMatches = await comparePasswords(refreshToken, userAuth.refreshTokenHash);
    if (!tokenMatches) {
      return sendUnauthorizedResponse(res, 'Invalid session');
    }

    const newAccessToken = generateAccessToken({ id: user.id });
    const newRefreshToken = generateRefreshToken({ id: user.id });
    const newRefreshTokenHash = await hashPassword(newRefreshToken);

    await UserService.updateRefreshTokenHash(user.id, newRefreshTokenHash);

    setAuthCookies(res, newAccessToken, newRefreshToken);

    return sendSuccessNoDataResponse(res, 'Session refreshed');
  } catch (error) {
    next(error);
  }
};

export const getProfile = async ( req: Request, res: Response,next: NextFunction) => {
  try {
    if (!req.user?.id) {
      return sendUnauthorizedResponse(res, 'Unauthorized');
    }

    const profile = await UserService.getUserByID(req.user.id);

    return sendSuccessResponse(res, profile);
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user?.id) {
      return sendUnauthorizedResponse(res, 'Unauthorized');
    }

    const { username, email, avatarUrl } = req.body;
    const data: { username?: string; email?: string; avatarUrl?: string } = {};

    if (typeof username === 'string' && username.trim().length > 0) {
      data.username = username.trim();
    }
    if (typeof email === 'string' && email.trim().length > 0) {
      data.email = email.trim();
    }
    if (typeof avatarUrl === 'string') {
      data.avatarUrl = avatarUrl.trim();
    }

    if (Object.keys(data).length === 0) {
      return sendBadRequestResponse(res, 'At least one field is required');
    }

    const updatedProfile = await UserService.updateUserByID(req.user.id, data);
    return sendSuccessResponse(res, updatedProfile);
  } catch (error) {
    next(error);
  }
};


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

        const allUsers = await UserService.getAllUsers();
        const defaultRole = allUsers.length === 0 ? 'GLOBAL_ADMIN' : 'USER';

        const hashedPassword = await hashPassword(password);

        const user = await UserService.createUser({
            username, email, password: hashedPassword, globalRole: defaultRole,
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
            const accessToken = generateAccessToken({ id: user.id });
            const refreshToken = generateRefreshToken({ id: user.id });
            const refreshTokenHash = await hashPassword(refreshToken);

            await UserService.updateRefreshTokenHash(user.id, refreshTokenHash);

            setAuthCookies(response, accessToken, refreshToken);

            const responseData = {
                id: user.id,
                username: user.username,
                email: user.email,
                globalRole: user.globalRole,
            };
            return sendSuccessResponse(response, responseData);
        } else { return sendUnauthorizedResponse(response, 'Credential Error');}
    } catch (error:any) {
        next(error);
    }
};

export const logout = async (request:Request, response:Response, next:NextFunction) => {
    try{
                const userId = request.user?.id;
                if (userId) {
                        await UserService.updateRefreshTokenHash(userId, null);
                }
                clearAuthCookies(response);
        return sendSuccessNoDataResponse(response, "Logout successful");
    }catch (error) {
        next(error);
    }
};


