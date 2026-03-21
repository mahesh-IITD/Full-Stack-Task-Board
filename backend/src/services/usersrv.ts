import {db} from '../utils/db.server';

export const getAllUsers = async () => {
  return db.user.findMany();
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
        },
    });
};

export const createUser = async (data: {
    username: string,
    email: string,
    password: string,
}) => {
    return db.user.create({
        data,
        select: {
            id: true,
            username: true,
            email: true,
        },
    });
};

export const updateUserByID = async (id:number, 
    data: {
        username?:string,
        email?:string,
}) => {
    return db.user.update({
        where: {id},
        data,
        select: {
            username:true,
            email:true,
        },
    });
};

export const deleteUserByID = async (id: number) => {
    return db.user.delete({
        where: { id },
    });
};