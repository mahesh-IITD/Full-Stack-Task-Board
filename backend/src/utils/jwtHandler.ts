import jwt, { SignOptions } from 'jsonwebtoken';

type TPayload = { id: number };

const getJwtSecret = (): string => {
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
        throw new Error('JWT_SECRET is not configured');
    }
    return jwtSecret;
};

export const generateToken = (payload: TPayload, expiresIn: SignOptions["expiresIn"]): string => {
    return jwt.sign(payload, getJwtSecret(), { expiresIn });
}

export const verifyToken = (token: string) : TPayload => {
    return jwt.verify(token, getJwtSecret()) as TPayload;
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