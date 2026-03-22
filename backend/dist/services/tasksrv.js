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
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteTaskByID = exports.updateTaskByID = exports.createTask = exports.getTasksByID = exports.getTasksByBoard = exports.isValidStatusTransition = exports.toStatusFromColumnName = exports.allowedTransitions = void 0;
const db_server_1 = require("../utils/db.server");
exports.allowedTransitions = {
    TODO: ["IN_PROGRESS"],
    IN_PROGRESS: ["TODO", "REVIEW", "DONE"],
    REVIEW: ["IN_PROGRESS", "DONE"],
    DONE: ["REVIEW"],
};
const toStatusFromColumnName = (columnName) => {
    const normalized = columnName.trim().toLowerCase();
    if (normalized === "to do")
        return "TODO";
    if (normalized === "in progress")
        return "IN_PROGRESS";
    if (normalized === "review")
        return "REVIEW";
    if (normalized === "done")
        return "DONE";
    return "TODO";
};
exports.toStatusFromColumnName = toStatusFromColumnName;
const isValidStatusTransition = (fromStatus, toStatus) => {
    const validNext = exports.allowedTransitions[fromStatus] || [];
    return validNext.includes(toStatus);
};
exports.isValidStatusTransition = isValidStatusTransition;
const createTaskHistory = (taskId, action, oldAction, newAction, actorId) => __awaiter(void 0, void 0, void 0, function* () {
    yield db_server_1.db.taskHistory.create({
        data: {
            taskId,
            action,
            oldAction: oldAction || undefined,
            newAction: newAction || undefined,
            actorId,
        },
    });
});
const createNotification = (userId, message) => __awaiter(void 0, void 0, void 0, function* () {
    yield db_server_1.db.notification.create({
        data: { userId, message },
    });
});
const resolveAssigneeId = (assigneeId, assigneeUsername) => __awaiter(void 0, void 0, void 0, function* () {
    if (assigneeId !== undefined) {
        return assigneeId;
    }
    if (assigneeUsername === undefined) {
        return undefined;
    }
    const username = assigneeUsername.trim();
    if (!username || username.toLowerCase() === 'unassigned') {
        return null;
    }
    const assignee = yield db_server_1.db.user.findFirst({
        where: {
            username: {
                equals: username,
                mode: 'insensitive',
            },
        },
        select: { id: true },
    });
    if (!assignee) {
        throw new Error(`Assignee \"${username}\" not found`);
    }
    return assignee.id;
});
const checkWipLimit = (columnId) => __awaiter(void 0, void 0, void 0, function* () {
    const column = yield db_server_1.db.boardColumn.findUnique({
        where: { id: columnId },
        include: { tasks: true },
    });
    if (!column) {
        throw new Error("Column not found 🥲");
    }
    if (column.wipLimit && column.tasks.length >= column.wipLimit) {
        throw new Error(`WIP limit reached for column ${column.name}`);
    }
    return column;
});
const getTasksByBoard = (boardId) => __awaiter(void 0, void 0, void 0, function* () {
    return db_server_1.db.task.findMany({
        where: { boardId },
        include: {
            assignee: true,
            reporter: true,
            comments: true,
            column: true,
        },
    });
});
exports.getTasksByBoard = getTasksByBoard;
const getTasksByID = (id) => __awaiter(void 0, void 0, void 0, function* () {
    return db_server_1.db.task.findUnique({
        where: { id },
        include: {
            assignee: true,
            reporter: true,
            comments: true,
            history: true,
            children: true,
            column: true,
        },
    });
});
exports.getTasksByID = getTasksByID;
const createTask = (data) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const { assigneeUsername, assigneeId } = data, taskData = __rest(data, ["assigneeUsername", "assigneeId"]);
    if (data.parentId) {
        const parent = yield db_server_1.db.task.findUnique({
            where: { id: data.parentId },
        });
        if (!parent) {
            throw new Error("Parent not found 😭");
        }
        if (parent.type !== "STORY") {
            throw new Error("Parent must be a STORY 😀");
        }
    }
    const board = yield db_server_1.db.board.findUnique({
        where: { id: data.boardId },
        include: { columns: { orderBy: { position: "asc" } } },
    });
    if (!board) {
        throw new Error("Board not Found");
    }
    const destinationColumnId = data.columnId || ((_a = board.columns[0]) === null || _a === void 0 ? void 0 : _a.id);
    if (!destinationColumnId) {
        throw new Error("Board has No Columns");
    }
    const destinationColumn = yield checkWipLimit(destinationColumnId);
    const latestTask = yield db_server_1.db.task.findFirst({
        where: { columnId: destinationColumnId },
        orderBy: { position: "desc" },
    });
    const nextPosition = ((latestTask === null || latestTask === void 0 ? void 0 : latestTask.position) || 0) + 1;
    const status = data.status || (0, exports.toStatusFromColumnName)(destinationColumn.name);
    const resolvedAssigneeId = yield resolveAssigneeId(assigneeId, assigneeUsername);
    const createdTask = yield db_server_1.db.task.create({
        data: Object.assign(Object.assign({}, taskData), { assigneeId: resolvedAssigneeId === undefined ? undefined : resolvedAssigneeId, columnId: destinationColumnId, status, position: taskData.position || nextPosition }),
        include: {
            assignee: true,
            reporter: true,
        },
    });
    if (createdTask.assigneeId) {
        yield createNotification(createdTask.assigneeId, `Task assigned: ${createdTask.title}`);
    }
    return createdTask;
});
exports.createTask = createTask;
const updateParentStatus = (parentId) => __awaiter(void 0, void 0, void 0, function* () {
    const children = yield db_server_1.db.task.findMany({
        where: { parentId },
    });
    if (children.length === 0)
        return;
    const allDone = children.every((child) => child.status === "DONE");
    const allTodo = children.every((child) => child.status === 'TODO');
    yield db_server_1.db.task.update({
        where: { id: parentId },
        data: {
            status: allDone ? 'DONE' : allTodo ? 'TODO' : 'IN_PROGRESS',
        },
    });
});
const updateTaskByID = (id, data, actorId) => __awaiter(void 0, void 0, void 0, function* () {
    const existingTask = yield db_server_1.db.task.findUnique({
        where: { id },
        include: { column: true, children: true },
    });
    if (!existingTask) {
        throw new Error("Task not found");
    }
    if (existingTask.type === "STORY" && data.columnId && data.columnId !== existingTask.columnId) {
        throw new Error("Story can't go colmns directly");
    }
    if (existingTask.type === "STORY" && data.status) {
        const DoneChild = existingTask.children.some((child) => child.status === "DONE");
        if (data.status === "TODO" && DoneChild) {
            throw new Error('Story status is incompatible with children states');
        }
    }
    if (data.status && data.status !== existingTask.status) {
        if (!(0, exports.isValidStatusTransition)(existingTask.status, data.status)) {
            throw new Error(`Invalid transition ${existingTask.status} → ${data.status}`);
        }
    }
    let resolvedStatus = data.status;
    const resolvedAssigneeId = yield resolveAssigneeId(data.assigneeId, data.assigneeUsername);
    if (data.columnId && data.columnId !== existingTask.columnId) {
        const destinationColumn = yield checkWipLimit(data.columnId);
        resolvedStatus = (0, exports.toStatusFromColumnName)(destinationColumn.name);
    }
    const updatePayload = {
        title: data.title,
        description: data.description,
        dueDate: data.dueDate,
        priority: data.priority,
        columnId: data.columnId,
        status: resolvedStatus,
    };
    if (data.parentId !== undefined) {
        updatePayload.parentId = data.parentId ? Number(data.parentId) : null;
    }
    if (resolvedAssigneeId !== undefined) {
        updatePayload.assigneeId = resolvedAssigneeId;
    }
    const nextStatus = resolvedStatus !== null && resolvedStatus !== void 0 ? resolvedStatus : existingTask.status;
    if (nextStatus === 'DONE') {
        updatePayload.resolvedAt = existingTask.resolvedAt || new Date();
        updatePayload.doneAt = existingTask.doneAt || new Date();
        updatePayload.closedAt = existingTask.closedAt || new Date();
    }
    const updatedTask = yield db_server_1.db.task.update({
        where: { id },
        data: updatePayload,
    });
    if (existingTask.status !== updatedTask.status) {
        yield createTaskHistory(id, 'STATUS_CHANGED', existingTask.status, updatedTask.status, actorId);
        if (updatedTask.assigneeId) {
            yield createNotification(updatedTask.assigneeId, `Task status updated to ${updatedTask.status}`);
        }
    }
    if (existingTask.assigneeId !== updatedTask.assigneeId) {
        yield createTaskHistory(id, 'ASSIGNEE_CHANGED', existingTask.assigneeId ? String(existingTask.assigneeId) : null, updatedTask.assigneeId ? String(updatedTask.assigneeId) : null, actorId);
        if (updatedTask.assigneeId) {
            yield createNotification(updatedTask.assigneeId, `Task assigned: ${updatedTask.title}`);
        }
    }
    if (updatedTask.parentId) {
        yield updateParentStatus(updatedTask.parentId);
    }
    return updatedTask;
});
exports.updateTaskByID = updateTaskByID;
const deleteTaskByID = (id, actorId) => __awaiter(void 0, void 0, void 0, function* () {
    const existingTask = yield db_server_1.db.task.findUnique({
        where: { id },
        select: {
            id: true,
            title: true,
            assigneeId: true,
            type: true,
            children: {
                select: {
                    id: true,
                    title: true,
                    assigneeId: true,
                },
            },
        },
    });
    if (!existingTask) {
        throw new Error('Task not found');
    }
    yield db_server_1.db.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
        if (existingTask.type === 'STORY' && existingTask.children.length > 0) {
            const childTaskIds = existingTask.children.map((child) => child.id);
            yield tx.taskHistory.deleteMany({
                where: { taskId: { in: childTaskIds } },
            });
            yield tx.comment.deleteMany({
                where: { taskId: { in: childTaskIds } },
            });
            yield tx.task.deleteMany({
                where: { id: { in: childTaskIds } },
            });
        }
        yield tx.taskHistory.deleteMany({
            where: { taskId: id },
        });
        yield tx.comment.deleteMany({
            where: { taskId: id },
        });
        yield tx.task.delete({
            where: { id },
        });
    }));
    const recipients = new Set();
    if (existingTask.assigneeId && existingTask.assigneeId !== actorId) {
        recipients.add(existingTask.assigneeId);
    }
    if (existingTask.type === 'STORY') {
        existingTask.children.forEach((child) => {
            if (child.assigneeId && child.assigneeId !== actorId) {
                recipients.add(child.assigneeId);
            }
        });
    }
    const taskType = existingTask.type === 'STORY' ? 'Story' : 'Task';
    const message = `${taskType} deleted: ${existingTask.title}`;
    try {
        yield Promise.all(Array.from(recipients).map((recipientId) => createNotification(recipientId, message).catch((e) => {
            console.error(`Notification failed for user ${recipientId}:`, e);
        })));
    }
    catch (error) {
        console.error('Error sending delete notifications:', error);
    }
});
exports.deleteTaskByID = deleteTaskByID;
