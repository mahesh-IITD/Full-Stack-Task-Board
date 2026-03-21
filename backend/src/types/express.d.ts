export type TAuthenticatedUser = {
    id: number;
    username: string;
    email: string;
};

declare global {
    namespace Express {
        interface Request {
            user?: TAuthenticatedUser;
        }
    }
}