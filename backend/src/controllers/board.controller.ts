import { NextFunction, Request, Response } from "express";
import * as BoardService from '../services/boardsrv';
import { sendBadRequestResponse, sendNotFoundResponse, sendSuccessNoDataResponse, sendSuccessResponse } from '../utils/responseHandler';

export const createBoard = async (req: Request, res:Response, next: NextFunction) => {
    try {
        const board = await BoardService.createBoard(req.body);
        return sendSuccessResponse(res, board, 201);
    } catch (error){
        next(error);
    }
};



export const getBoards = async (req: Request, res:Response, next: NextFunction) => {
    try {
        const projectId = parseInt(req.params.id as string, 10);
        const boards = await BoardService.getBoardsByProject(projectId);
        return sendSuccessResponse(res, boards);
    } catch (error){
        next(error);
    }
};