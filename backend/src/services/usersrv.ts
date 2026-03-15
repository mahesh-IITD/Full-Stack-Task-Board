import {db} from '../utils/db.server';

export const getUserByUsername = async (username:string) => {
    return db.user.findUnique({
        where: {
            username: username,
        },
        select: {
            id: true,
            fullName: true,
            username: true,
            email: true,
            password: true,
        },
    });
};

export const getUserByID = async (id: string) => {
    return db.user.findUnique({
        where: {
            id: id,
        },
        select: {
            id: true,
            fullName: true,
            username: true,
            email: true,
        },
    });
};

export const updateUserByID = async (id:string, 
    data: {
        fullName?:string,
        username?:string,
        email?:string,
}) => {
    return db.user.update({
        where:{
            id:id,
        },
        data:data,
        select: {
            fullName:true,
            username:true,
            email:true,
        },
    });
};