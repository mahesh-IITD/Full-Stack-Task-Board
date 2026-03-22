import {db} from '../utils/db.server';

export const getAllUsers = async () => {
    return db.user.findMany({
        select: {
            id: true,
            username: true,
            email: true,
            avatarUrl: true,
            globalRole: true,
            createdAt: true,
            updatedAt: true,
        },
    });
};

export const getUserByEmail = async (email:string) => {
    return db.user.findUnique({
        where: {
            email: email,
        },
        select: {
            id: true,
            username: true,
            email: true,
            password: true,
            globalRole: true,
            refreshTokenHash: true,
        },
    });
};

export const getUserByUsername = async (username: string) => {
    return db.user.findUnique({
        where: {
            username: username,
        },
        select: {
            id: true,
            username: true,
            email: true,
            password: true,
            globalRole: true,
            refreshTokenHash: true,
        },
    });
};

export const getUserByID = async (id: number) => {
    return db.user.findUnique({
        where: { id },
        select: {
            id: true,
            username: true,
            email: true,
            avatarUrl: true,
            globalRole: true,
        },
    });
};

export const getUserAuthByID = async (id: number) => {
    return db.user.findUnique({
        where: { id },
        select: {
            id: true,
            refreshTokenHash: true,
        },
    });
};

export const createUser = async (data: {
    username: string,
    email: string,
    password: string,
    avatarUrl?: string,
    globalRole?: "GLOBAL_ADMIN" | "USER",
}) => {
    return db.user.create({
        data,
        select: {
            id: true,
            username: true,
            email: true,
            avatarUrl: true,
            globalRole: true,
        },
    });
};

export const updateUserByID = async (id:number, 
    data: {
        username?:string,
        email?:string,
        avatarUrl?: string,
}) => {
    return db.user.update({
        where: {id},
        data,
        select: {
            id: true,
            username:true,
            email:true,
            avatarUrl: true,
            globalRole: true,
        },
    });
};

export const updateRefreshTokenHash = async (id: number, refreshTokenHash: string | null) => {
  return db.user.update({
    where: { id },
    data: { refreshTokenHash },
  });
};

export const deleteUserByID = async (id: number) => {
    return db.user.delete({
        where: { id },
    });
};