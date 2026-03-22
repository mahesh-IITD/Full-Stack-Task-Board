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
exports.removeProjectMember = exports.listProjectMembers = exports.addOrUpdateProjectMember = exports.archiveProjectById = exports.updateProjectById = exports.getProjectById = exports.getProjects = exports.createProject = void 0;
const db_server_1 = require("../utils/db.server");
const createProject = (data) => __awaiter(void 0, void 0, void 0, function* () {
    const project = yield db_server_1.db.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
        const createdProject = yield tx.project.create({
            data: Object.assign(Object.assign({}, data), { updatedAt: new Date() }),
        });
        yield tx.projectMember.create({
            data: {
                projectId: createdProject.id,
                userId: data.ownerId,
                role: 'ADMIN'
            },
        });
        const board = yield tx.board.create({
            data: {
                name: `${createdProject.name} Board`,
                projectId: createdProject.id,
            },
        });
        yield tx.boardColumn.createMany({
            data: [
                { boardId: board.id, name: 'To Do', position: 1 },
                { boardId: board.id, name: 'In Progress', position: 2 },
                { boardId: board.id, name: 'Review', position: 3 },
                { boardId: board.id, name: 'Done', position: 4 },
            ],
        });
        return createdProject;
    }));
    return project;
});
exports.createProject = createProject;
const getProjects = () => __awaiter(void 0, void 0, void 0, function* () {
    return db_server_1.db.project.findMany({
        where: { archivedAt: null },
        include: {
            boards: true,
            members: {
                include: {
                    user: {
                        select: { id: true, username: true, email: true, avatarUrl: true },
                    },
                },
            },
        }
    });
});
exports.getProjects = getProjects;
const getProjectById = (id) => __awaiter(void 0, void 0, void 0, function* () {
    return db_server_1.db.project.findUnique({
        where: { id },
        include: {
            boards: true,
            members: {
                include: {
                    user: {
                        select: { id: true, username: true, email: true, avatarUrl: true },
                    },
                },
            },
        }
    });
});
exports.getProjectById = getProjectById;
const updateProjectById = (id, data) => __awaiter(void 0, void 0, void 0, function* () {
    return db_server_1.db.project.update({
        where: { id },
        data,
    });
});
exports.updateProjectById = updateProjectById;
const archiveProjectById = (id) => __awaiter(void 0, void 0, void 0, function* () {
    return db_server_1.db.project.update({
        where: { id },
        data: { archivedAt: new Date() },
    });
});
exports.archiveProjectById = archiveProjectById;
const addOrUpdateProjectMember = (projectId, userId, role) => __awaiter(void 0, void 0, void 0, function* () {
    return db_server_1.db.projectMember.upsert({
        where: {
            userId_projectId: {
                userId,
                projectId,
            },
        },
        update: {
            role,
        },
        create: {
            projectId,
            userId,
            role,
        },
    });
});
exports.addOrUpdateProjectMember = addOrUpdateProjectMember;
const listProjectMembers = (projectId) => __awaiter(void 0, void 0, void 0, function* () {
    return db_server_1.db.projectMember.findMany({
        where: { projectId },
        include: {
            user: {
                select: { id: true, username: true, email: true, avatarUrl: true },
            },
        },
    });
});
exports.listProjectMembers = listProjectMembers;
const removeProjectMember = (projectId, userId) => __awaiter(void 0, void 0, void 0, function* () {
    return db_server_1.db.projectMember.delete({
        where: {
            userId_projectId: {
                userId,
                projectId,
            },
        },
    });
});
exports.removeProjectMember = removeProjectMember;
