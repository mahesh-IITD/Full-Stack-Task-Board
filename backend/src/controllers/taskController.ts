import { NextFunction, Request, Response } from "express";
import * as TaskService from '../services/tasksrv';
import { sendBadRequestResponse, sendNotFoundResponse, sendSuccessNoDataResponse, sendSuccessResponse } from '../utils/responseHandler';

export const listTasks = async ()





// // const userClient = new PrismaClient().user;

// // export const getAllUser = async (req:Request,res:Response) => {
// //     try {
// //         const allUser = await userClient.findMany({
// //             include: {
// //                 projects: true

// //             }
// //         })

// //         res.send(200).json({ data: allUser});

// //     }catch (e) {
// //         console.log(e)
// //     }
// // }