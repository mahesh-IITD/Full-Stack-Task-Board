"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteColumn = exports.reorderBoardColumns = exports.updateColumnWip = exports.renameColumn = exports.addColumn = exports.getBoards = exports.createBoard = void 0;
const BoardService = __importStar(require("../services/boardsrv"));
const responseHandler_1 = require("../utils/responseHandler");
const createBoard = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { name, projectId } = req.body;
        if (!name || !projectId) {
            return (0, responseHandler_1.sendBadRequestResponse)(res, 'name and projectId are required');
        }
        const board = yield BoardService.createBoard(req.body);
        return (0, responseHandler_1.sendSuccessResponse)(res, board, 201);
    }
    catch (error) {
        next(error);
    }
});
exports.createBoard = createBoard;
const getBoards = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const projectId = parseInt(req.params.projectId, 10);
        if (Number.isNaN(projectId)) {
            return (0, responseHandler_1.sendBadRequestResponse)(res, 'Invalid projectId');
        }
        const boards = yield BoardService.getBoardsByProject(projectId);
        return (0, responseHandler_1.sendSuccessResponse)(res, boards);
    }
    catch (error) {
        next(error);
    }
});
exports.getBoards = getBoards;
const addColumn = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const boardId = Number(req.params.boardId);
        const { name, wipLimit } = req.body;
        if (Number.isNaN(boardId) || !name) {
            return (0, responseHandler_1.sendBadRequestResponse)(res, 'boardId and name are required');
        }
        const column = yield BoardService.addBoardColumn({ boardId, name, wipLimit });
        return (0, responseHandler_1.sendSuccessResponse)(res, column, 201);
    }
    catch (error) {
        next(error);
    }
});
exports.addColumn = addColumn;
const renameColumn = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const columnId = Number(req.params.columnId);
        const { name } = req.body;
        if (Number.isNaN(columnId) || !name) {
            return (0, responseHandler_1.sendBadRequestResponse)(res, 'columnId and name are required');
        }
        const column = yield BoardService.renameBoardColumn(columnId, name);
        return (0, responseHandler_1.sendSuccessResponse)(res, column);
    }
    catch (error) {
        next(error);
    }
});
exports.renameColumn = renameColumn;
const updateColumnWip = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const columnId = Number(req.params.columnId);
        const wipLimit = req.body.wipLimit === null || req.body.wipLimit === undefined ? null : Number(req.body.wipLimit);
        if (Number.isNaN(columnId) || (wipLimit !== null && Number.isNaN(wipLimit))) {
            return (0, responseHandler_1.sendBadRequestResponse)(res, 'Invalid columnId or wipLimit');
        }
        const column = yield BoardService.updateBoardColumnWipLimit(columnId, wipLimit);
        return (0, responseHandler_1.sendSuccessResponse)(res, column);
    }
    catch (error) {
        next(error);
    }
});
exports.updateColumnWip = updateColumnWip;
const reorderBoardColumns = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const boardId = Number(req.params.boardId);
        const orderedColumnIds = req.body.orderedColumnIds;
        if (Number.isNaN(boardId) || !Array.isArray(orderedColumnIds) || orderedColumnIds.length === 0) {
            return (0, responseHandler_1.sendBadRequestResponse)(res, 'boardId and orderedColumnIds are required');
        }
        const columns = yield BoardService.reorderColumns(boardId, orderedColumnIds.map(Number));
        return (0, responseHandler_1.sendSuccessResponse)(res, columns);
    }
    catch (error) {
        next(error);
    }
});
exports.reorderBoardColumns = reorderBoardColumns;
const deleteColumn = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const columnId = Number(req.params.columnId);
        if (Number.isNaN(columnId)) {
            return (0, responseHandler_1.sendBadRequestResponse)(res, 'Invalid columnId');
        }
        const column = yield BoardService.getColumnById(columnId);
        if (!column) {
            return (0, responseHandler_1.sendNotFoundResponse)(res, 'Column not found');
        }
        if (column.tasks.length > 0) {
            return (0, responseHandler_1.sendBadRequestResponse)(res, 'Cannot delete non-empty column');
        }
        yield BoardService.deleteBoardColumn(columnId);
        return (0, responseHandler_1.sendSuccessNoDataResponse)(res, 'Column deleted');
    }
    catch (error) {
        next(error);
    }
});
exports.deleteColumn = deleteColumn;
