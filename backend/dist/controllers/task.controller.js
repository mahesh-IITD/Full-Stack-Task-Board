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
exports.deleteTask = exports.updateTask = exports.getTask = exports.listTasks = exports.createTask = void 0;
const TaskService = __importStar(require("../services/tasksrv"));
const responseHandler_1 = require("../utils/responseHandler");
const createTask = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { title, boardId, reporterId, type, parentId, status, dueDate } = req.body;
        if (!title || !boardId || !reporterId || !type) {
            return (0, responseHandler_1.sendBadRequestResponse)(res, "Title, BoardId, ReporterId, Types are required ");
        }
        const allowedTypes = ["STORY", "TASK", "BUG"];
        if (!allowedTypes.includes(type)) {
            return (0, responseHandler_1.sendBadRequestResponse)(res, "Invalid Task Type");
        }
        const allowedStatus = ["TODO", "IN_PROGRESS", "REVIEW", "DONE"];
        if (status && !allowedStatus.includes(status)) {
            return (0, responseHandler_1.sendBadRequestResponse)(res, "Invalid Status");
        }
        if (type === "STORY" && parentId) {
            return (0, responseHandler_1.sendBadRequestResponse)(res, "Story cannot have parent");
        }
        let normalizedDueDate;
        if (dueDate) {
            const parsed = new Date(dueDate);
            if (Number.isNaN(parsed.getTime())) {
                return (0, responseHandler_1.sendBadRequestResponse)(res, "Invalid due date format");
            }
            normalizedDueDate = parsed;
        }
        const task = yield TaskService.createTask(Object.assign(Object.assign({}, req.body), { dueDate: normalizedDueDate }));
        return (0, responseHandler_1.sendSuccessResponse)(res, task, 201);
    }
    catch (error) {
        next(error);
    }
});
exports.createTask = createTask;
const listTasks = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const boardId = parseInt(req.params.boardId, 10);
        const tasks = yield TaskService.getTasksByBoard(boardId);
        return (0, responseHandler_1.sendSuccessResponse)(res, tasks);
    }
    catch (error) {
        next(error);
    }
});
exports.listTasks = listTasks;
const getTask = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = parseInt(req.params.id, 10);
        const task = yield TaskService.getTasksByID(id);
        if (!task) {
            return (0, responseHandler_1.sendBadRequestResponse)(res, "Task Not Found 🥲");
        }
        return (0, responseHandler_1.sendSuccessResponse)(res, task);
    }
    catch (error) {
        next(error);
    }
});
exports.getTask = getTask;
const updateTask = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const id = parseInt(req.params.id, 10);
        const data = Object.assign({}, req.body);
        if (data.dueDate) {
            const parsed = new Date(data.dueDate);
            if (Number.isNaN(parsed.getTime())) {
                return (0, responseHandler_1.sendBadRequestResponse)(res, 'Invalid due date format');
            }
            data.dueDate = parsed;
        }
        if (!((_a = req.user) === null || _a === void 0 ? void 0 : _a.id)) {
            return (0, responseHandler_1.sendBadRequestResponse)(res, "Unauthorized");
        }
        const updatedTask = yield TaskService.updateTaskByID(id, data, req.user.id);
        return (0, responseHandler_1.sendSuccessResponse)(res, updatedTask);
    }
    catch (error) {
        next(error);
    }
});
exports.updateTask = updateTask;
const deleteTask = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const id = parseInt(req.params.id, 10);
        if (!((_a = req.user) === null || _a === void 0 ? void 0 : _a.id)) {
            return (0, responseHandler_1.sendBadRequestResponse)(res, "Unauthorized");
        }
        yield TaskService.deleteTaskByID(id, req.user.id);
        return (0, responseHandler_1.sendSuccessNoDataResponse)(res, "Task deleted");
    }
    catch (error) {
        next(error);
    }
});
exports.deleteTask = deleteTask;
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
