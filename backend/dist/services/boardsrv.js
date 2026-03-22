"use strict";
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
exports.getColumnById = exports.deleteBoardColumn = exports.reorderColumns = exports.updateBoardColumnWipLimit = exports.renameBoardColumn = exports.addBoardColumn = exports.getBoardsByProject = exports.createBoard = void 0;
const db_server_1 = require("../utils/db.server");
const createBoard = (data) => __awaiter(void 0, void 0, void 0, function* () {
    const board = yield db_server_1.db.board.create({
        data,
    });
    const defaultColumns = [
        { name: 'To Do', position: 1 },
        { name: 'In Progress', position: 2 },
        { name: 'Review', position: 3 },
        { name: 'Done', position: 4 },
    ];
    yield db_server_1.db.boardColumn.createMany({
        data: defaultColumns.map((column) => ({
            boardId: board.id,
            name: column.name,
            position: column.position,
        })),
    });
    return db_server_1.db.board.findUnique({
        where: { id: board.id },
        include: {
            columns: { orderBy: { position: 'asc' } },
        },
    });
});
exports.createBoard = createBoard;
const getBoardsByProject = (projectId) => __awaiter(void 0, void 0, void 0, function* () {
    return db_server_1.db.board.findMany({
        where: { projectId },
        include: {
            columns: {
                orderBy: { position: 'asc' },
                include: {
                    tasks: true,
                },
            },
        },
    });
});
exports.getBoardsByProject = getBoardsByProject;
const addBoardColumn = (data) => __awaiter(void 0, void 0, void 0, function* () {
    const lastColumn = yield db_server_1.db.boardColumn.findFirst({
        where: { boardId: data.boardId },
        orderBy: { position: 'desc' },
    });
    return db_server_1.db.boardColumn.create({
        data: {
            boardId: data.boardId,
            name: data.name,
            wipLimit: data.wipLimit,
            position: ((lastColumn === null || lastColumn === void 0 ? void 0 : lastColumn.position) || 0) + 1,
        },
    });
});
exports.addBoardColumn = addBoardColumn;
const renameBoardColumn = (columnId, name) => __awaiter(void 0, void 0, void 0, function* () {
    return db_server_1.db.boardColumn.update({
        where: { id: columnId },
        data: { name },
    });
});
exports.renameBoardColumn = renameBoardColumn;
const updateBoardColumnWipLimit = (columnId, wipLimit) => __awaiter(void 0, void 0, void 0, function* () {
    return db_server_1.db.boardColumn.update({
        where: { id: columnId },
        data: { wipLimit },
    });
});
exports.updateBoardColumnWipLimit = updateBoardColumnWipLimit;
const reorderColumns = (boardId, orderedColumnIds) => __awaiter(void 0, void 0, void 0, function* () {
    const validColumns = yield db_server_1.db.boardColumn.findMany({
        where: { boardId, id: { in: orderedColumnIds } },
        select: { id: true },
    });
    if (validColumns.length !== orderedColumnIds.length) {
        throw new Error('Invalid column ordering request');
    }
    yield Promise.all(orderedColumnIds.map((columnId, index) => db_server_1.db.boardColumn.update({
        where: { id: columnId },
        data: { position: index + 1 },
    })));
    return db_server_1.db.boardColumn.findMany({
        where: { boardId },
        orderBy: { position: 'asc' },
    });
});
exports.reorderColumns = reorderColumns;
const deleteBoardColumn = (columnId) => __awaiter(void 0, void 0, void 0, function* () {
    return db_server_1.db.boardColumn.delete({
        where: { id: columnId },
    });
});
exports.deleteBoardColumn = deleteBoardColumn;
const getColumnById = (columnId) => __awaiter(void 0, void 0, void 0, function* () {
    return db_server_1.db.boardColumn.findUnique({
        where: { id: columnId },
        include: { tasks: true },
    });
});
exports.getColumnById = getColumnById;
