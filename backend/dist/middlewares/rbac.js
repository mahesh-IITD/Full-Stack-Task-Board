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
exports.requireProjectRole = exports.requireGlobalAdmin = void 0;
const responseHandler_1 = require("../utils/responseHandler");
const db_server_1 = require("../utils/db.server");
const roleWeight = {
    VIEWER: 1,
    MEMBER: 2,
    ADMIN: 3,
};
const parseId = (value) => {
    if (value === undefined || value === null || value === '') {
        return null;
    }
    const parsed = Number(value);
    if (!Number.isInteger(parsed) || parsed <= 0) {
        return null;
    }
    return parsed;
};
const parseProjectId = (request) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d, _e, _f;
    const candidate = request.params.projectId ||
        ((_a = request.body) === null || _a === void 0 ? void 0 : _a.projectId) ||
        request.query.projectId;
    const projectId = parseId(candidate);
    if (projectId) {
        return projectId;
    }
    const boardId = parseId(request.params.boardId || ((_b = request.body) === null || _b === void 0 ? void 0 : _b.boardId));
    if (boardId) {
        const board = yield db_server_1.db.board.findUnique({ where: { id: boardId } });
        return (board === null || board === void 0 ? void 0 : board.projectId) || null;
    }
    const columnId = parseId(request.params.columnId || ((_c = request.body) === null || _c === void 0 ? void 0 : _c.columnId));
    if (columnId) {
        const column = yield db_server_1.db.boardColumn.findUnique({
            where: { id: columnId },
            include: { board: true },
        });
        return ((_d = column === null || column === void 0 ? void 0 : column.board) === null || _d === void 0 ? void 0 : _d.projectId) || null;
    }
    const taskCandidate = request.params.taskId ||
        (request.baseUrl.includes('/tasks') ? request.params.id : undefined) ||
        ((_e = request.body) === null || _e === void 0 ? void 0 : _e.taskId);
    const taskId = parseId(taskCandidate);
    if (taskId) {
        const task = yield db_server_1.db.task.findUnique({
            where: { id: taskId },
            include: { board: true },
        });
        return ((_f = task === null || task === void 0 ? void 0 : task.board) === null || _f === void 0 ? void 0 : _f.projectId) || null;
    }
    return null;
});
const requireGlobalAdmin = (request, response, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    if (!((_a = request.user) === null || _a === void 0 ? void 0 : _a.id)) {
        return (0, responseHandler_1.sendUnauthorizedResponse)(response, 'Unauthorized');
    }
    const user = yield db_server_1.db.user.findUnique({ where: { id: request.user.id } });
    if (!user || user.globalRole !== 'GLOBAL_ADMIN') {
        return (0, responseHandler_1.sendForbiddenResponse)(response, 'Global admin access required');
    }
    next();
});
exports.requireGlobalAdmin = requireGlobalAdmin;
const requireProjectRole = (minimumRole) => {
    return (request, response, next) => __awaiter(void 0, void 0, void 0, function* () {
        var _a;
        if (!((_a = request.user) === null || _a === void 0 ? void 0 : _a.id)) {
            return (0, responseHandler_1.sendUnauthorizedResponse)(response, 'Unauthorized');
        }
        const projectId = yield parseProjectId(request);
        if (!projectId) {
            return (0, responseHandler_1.sendBadRequestResponse)(response, 'projectId is required');
        }
        const user = yield db_server_1.db.user.findUnique({ where: { id: request.user.id } });
        if ((user === null || user === void 0 ? void 0 : user.globalRole) === 'GLOBAL_ADMIN') {
            return next();
        }
        const membership = yield db_server_1.db.projectMember.findUnique({
            where: {
                userId_projectId: {
                    userId: request.user.id,
                    projectId,
                },
            },
        });
        if (!membership) {
            return (0, responseHandler_1.sendForbiddenResponse)(response, 'Project membership required');
        }
        const memberRole = membership.role;
        if (roleWeight[memberRole] < roleWeight[minimumRole]) {
            return (0, responseHandler_1.sendForbiddenResponse)(response, `${minimumRole} role required`);
        }
        return next();
    });
};
exports.requireProjectRole = requireProjectRole;
