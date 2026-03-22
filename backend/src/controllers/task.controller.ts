import { NextFunction, Request, Response } from "express";
import * as TaskService from '../services/tasksrv';
import { sendBadRequestResponse, sendNotFoundResponse, sendSuccessNoDataResponse, sendSuccessResponse } from '../utils/responseHandler';

export const createTask = async (req: Request, res:Response, next: NextFunction) => {
    try {
        const {title, boardId, reporterId, type, parentId, status, dueDate} = req.body;
        
        if (!title || !boardId || !reporterId || !type) {
            return sendBadRequestResponse(res, "Title, BoardId, ReporterId, Types are required ")
        }

        const allowedTypes = ["STORY", "TASK", "BUG"];
        if (!allowedTypes.includes(type)) {
            return sendBadRequestResponse(res, "Invalid Task Type");
        }

        const allowedStatus = ["TODO", "IN_PROGRESS", "REVIEW", "DONE"];
        if (status && !allowedStatus.includes(status)) {
        return sendBadRequestResponse(res, "Invalid Status");        
        }


        if (type === "STORY" && parentId) {
            return sendBadRequestResponse(res, "Story cannot have parent");
        }

        let normalizedDueDate: Date | undefined;
        if (dueDate) {
            const parsed = new Date(dueDate);
            if (Number.isNaN(parsed.getTime())) {
                return sendBadRequestResponse(res, "Invalid due date format");
            }
            normalizedDueDate = parsed;
        }

        const task = await TaskService.createTask({
            ...req.body,
            dueDate: normalizedDueDate,
        });
        return sendSuccessResponse(res, task, 201);
    } catch (error){
        next(error);
    }
};


export const listTasks = async (req: Request, res:Response, next: NextFunction) => {
    try {
        const boardId = parseInt(req.params.boardId as string, 10);
        const tasks = await TaskService.getTasksByBoard(boardId);
        return sendSuccessResponse(res, tasks);
    } catch (error){
        next(error);
    }
};

export const getTask = async (req: Request, res:Response, next: NextFunction) => {
    try {
        const id = parseInt(req.params.id as string, 10);
        const task = await TaskService.getTasksByID(id);

        if (!task) {
            return sendBadRequestResponse(res, "Task Not Found 🥲");
        }
        return sendSuccessResponse(res, task);
    } catch (error){
        next(error);
    }
};

export const updateTask = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id as string, 10);
        const data = { ...req.body };

        if (data.dueDate) {
            const parsed = new Date(data.dueDate);
            if (Number.isNaN(parsed.getTime())) {
                return sendBadRequestResponse(res, 'Invalid due date format');
            }
            data.dueDate = parsed;
        }

        if (!req.user?.id) {
            return sendBadRequestResponse(res, "Unauthorized");
        }

        const updatedTask = await TaskService.updateTaskByID(id, data, req.user.id);

    return sendSuccessResponse(res, updatedTask);
  } catch (error) {
    next(error);
  }
};


export const deleteTask = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id as string, 10);

        if (!req.user?.id) {
            return sendBadRequestResponse(res, "Unauthorized");
        }

        await TaskService.deleteTaskByID(id, req.user.id);

    return sendSuccessNoDataResponse(res, "Task deleted");
  } catch (error) {
    next(error);
  }
};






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