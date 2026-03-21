import { NextFunction, Request, Response } from "express";
import * as BoardService from '../services/boardsrv';
import { sendBadRequestResponse, sendNotFoundResponse, sendSuccessNoDataResponse, sendSuccessResponse } from '../utils/responseHandler';

export const createBoard = async (req: Request, res:Response, next: NextFunction) => {
    try {
                const { name, projectId } = req.body;
                if (!name || !projectId) {
                    return sendBadRequestResponse(res, 'name and projectId are required');
                }
        const board = await BoardService.createBoard(req.body);
        return sendSuccessResponse(res, board, 201);
    } catch (error){
        next(error);
    }
};



export const getBoards = async (req: Request, res:Response, next: NextFunction) => {
    try {
                const projectId = parseInt(req.params.projectId as string, 10);
                if (Number.isNaN(projectId)) {
                    return sendBadRequestResponse(res, 'Invalid projectId');
                }
        const boards = await BoardService.getBoardsByProject(projectId);
        return sendSuccessResponse(res, boards);
    } catch (error){
        next(error);
    }
};

export const addColumn = async (req: Request, res:Response, next: NextFunction) => {
    try {
        const boardId = Number(req.params.boardId);
        const { name, wipLimit } = req.body;
        if (Number.isNaN(boardId) || !name) {
            return sendBadRequestResponse(res, 'boardId and name are required');
        }

        const column = await BoardService.addBoardColumn({ boardId, name, wipLimit });
        return sendSuccessResponse(res, column, 201);
    } catch (error) {
        next(error);
    }
};

export const renameColumn = async (req: Request, res:Response, next: NextFunction) => {
    try {
        const columnId = Number(req.params.columnId);
        const { name } = req.body;
        if (Number.isNaN(columnId) || !name) {
            return sendBadRequestResponse(res, 'columnId and name are required');
        }

        const column = await BoardService.renameBoardColumn(columnId, name);
        return sendSuccessResponse(res, column);
    } catch (error) {
        next(error);
    }
};

export const updateColumnWip = async (req: Request, res:Response, next: NextFunction) => {
    try {
        const columnId = Number(req.params.columnId);
        const wipLimit = req.body.wipLimit === null || req.body.wipLimit === undefined ? null : Number(req.body.wipLimit);
        if (Number.isNaN(columnId) || (wipLimit !== null && Number.isNaN(wipLimit))) {
            return sendBadRequestResponse(res, 'Invalid columnId or wipLimit');
        }

        const column = await BoardService.updateBoardColumnWipLimit(columnId, wipLimit);
        return sendSuccessResponse(res, column);
    } catch (error) {
        next(error);
    }
};

export const reorderBoardColumns = async (req: Request, res:Response, next: NextFunction) => {
    try {
        const boardId = Number(req.params.boardId);
        const orderedColumnIds = req.body.orderedColumnIds as number[];
        if (Number.isNaN(boardId) || !Array.isArray(orderedColumnIds) || orderedColumnIds.length === 0) {
            return sendBadRequestResponse(res, 'boardId and orderedColumnIds are required');
        }

        const columns = await BoardService.reorderColumns(boardId, orderedColumnIds.map(Number));
        return sendSuccessResponse(res, columns);
    } catch (error) {
        next(error);
    }
};

export const deleteColumn = async (req: Request, res:Response, next: NextFunction) => {
    try {
        const columnId = Number(req.params.columnId);
        if (Number.isNaN(columnId)) {
            return sendBadRequestResponse(res, 'Invalid columnId');
        }

        const column = await BoardService.getColumnById(columnId);
        if (!column) {
            return sendNotFoundResponse(res, 'Column not found');
        }
        if (column.tasks.length > 0) {
            return sendBadRequestResponse(res, 'Cannot delete non-empty column');
        }

        await BoardService.deleteBoardColumn(columnId);
        return sendSuccessNoDataResponse(res, 'Column deleted');
    } catch (error) {
        next(error);
    }
};