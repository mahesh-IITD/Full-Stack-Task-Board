import { NextFunction, Request, Response } from "express";
import * as ProjectService from '../services/projectsrv';
import { sendBadRequestResponse, sendNotFoundResponse, sendSuccessNoDataResponse, sendSuccessResponse } from '../utils/responseHandler';

export const createProject = async (req: Request, res:Response, next: NextFunction) => {
    try {
        const project = await ProjectService.createProject(req.body);
        return sendSuccessResponse(res, project, 201);
    } catch (error){
        next(error);
    }
};



// export const getBoards = async (req: Request, res:Response, next: NextFunction) => {
//     try {
//         const projectId = parseInt(req.params.id as string, 10);
//         const boards = await BoardService.getBoardsByProject(projectId);
//         return sendSuccessResponse(res, boards);
//     } catch (error){
//         next(error);
//     }
// };