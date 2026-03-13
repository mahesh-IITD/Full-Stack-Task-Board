import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";

const userClient = new PrismaClient().user;

export const getAllUser = async (req:Request,res:Response) => {
    try {
        const allUser = await userClient.findMany({
            include: {
                projects: true

            }
        })

        res.send(200).json({ data: allUser});

    }catch (e) {
        console.log(e)
    }
}