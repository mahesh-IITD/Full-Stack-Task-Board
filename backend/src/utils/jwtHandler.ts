import jwt, { SignOptions } from 'jsonwebtoken';

type TPayload = { id: number };

export const generateToken = (payload: TPayload, expiresIn: SignOptions["expiresIn"]): string => {
    return jwt.sign(payload, process.env.JWT_SECRET as string, { expiresIn });
}

export const verifyToken = (token: string) : TPayload => {
    return jwt.verify(token, process.env.JWT_SECRET as string) as TPayload;
};

export const generateAccessToken = (payload: TPayload): string => {
    return generateToken(payload, '15m');
};

export const generateRefreshToken = (payload: TPayload): string => {
    return generateToken(payload, '30d');
};

export const verifyAccessToken = (token: string): TPayload => {
    return verifyToken(token);
};

export const verifyRefreshToken = (token: string): TPayload => {
    return verifyToken(token);
};