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
exports.removeMember = exports.listMembers = exports.upsertProjectMember = exports.archiveProject = exports.updateProject = exports.getProject = exports.listProjects = exports.createProject = void 0;
const ProjectService = __importStar(require("../services/projectsrv"));
const UserService = __importStar(require("../services/usersrv"));
const responseHandler_1 = require("../utils/responseHandler");
const createProject = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { name, description } = req.body;
        if (!name) {
            return (0, responseHandler_1.sendBadRequestResponse)(res, "Project name is Required");
        }
        if (!((_a = req.user) === null || _a === void 0 ? void 0 : _a.id)) {
            return (0, responseHandler_1.sendBadRequestResponse)(res, "Unauthorized");
        }
        const project = yield ProjectService.createProject({
            name,
            description,
            ownerId: req.user.id,
        });
        return (0, responseHandler_1.sendSuccessResponse)(res, project, 201);
    }
    catch (error) {
        next(error);
    }
});
exports.createProject = createProject;
const listProjects = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const projects = yield ProjectService.getProjects();
        return (0, responseHandler_1.sendSuccessResponse)(res, projects);
    }
    catch (error) {
        next(error);
    }
});
exports.listProjects = listProjects;
const getProject = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const projectId = Number(req.params.projectId);
        if (Number.isNaN(projectId)) {
            return (0, responseHandler_1.sendBadRequestResponse)(res, "Invalid ProjectID");
        }
        const project = yield ProjectService.getProjectById(projectId);
        if (!project) {
            return (0, responseHandler_1.sendNotFoundResponse)(res, "Project Not FOUND 🙂");
        }
        return (0, responseHandler_1.sendSuccessResponse)(res, project);
    }
    catch (error) {
        next(error);
    }
});
exports.getProject = getProject;
const updateProject = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const projectId = Number(req.params.projectId);
        if (Number.isNaN(projectId)) {
            return (0, responseHandler_1.sendBadRequestResponse)(res, "Invalid projectId");
        }
        const { name, description, ownerId } = req.body;
        if (name === undefined && description === undefined && ownerId === undefined) {
            return (0, responseHandler_1.sendBadRequestResponse)(res, "At least one field is required");
        }
        const project = yield ProjectService.updateProjectById(projectId, {
            name,
            description,
            ownerId,
        });
        return (0, responseHandler_1.sendSuccessResponse)(res, project);
    }
    catch (error) {
        next(error);
    }
});
exports.updateProject = updateProject;
const archiveProject = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const projectId = Number(req.params.projectId);
        if (Number.isNaN(projectId)) {
            return (0, responseHandler_1.sendBadRequestResponse)(res, "Invalid projectId");
        }
        yield ProjectService.archiveProjectById(projectId);
        return (0, responseHandler_1.sendSuccessNoDataResponse)(res, "Project archived");
    }
    catch (error) {
        next(error);
    }
});
exports.archiveProject = archiveProject;
const upsertProjectMember = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const projectId = Number(req.params.projectId);
        const { userId, username, role } = req.body;
        if (Number.isNaN(projectId) || !role) {
            return (0, responseHandler_1.sendBadRequestResponse)(res, "projectId and role are required");
        }
        const allowedRoles = ["ADMIN", "MEMBER", "VIEWER"];
        if (!allowedRoles.includes(role)) {
            return (0, responseHandler_1.sendBadRequestResponse)(res, "Invalid role");
        }
        let resolvedUserId = null;
        if (userId !== undefined && userId !== null && userId !== '') {
            const parsedUserId = Number(userId);
            if (Number.isNaN(parsedUserId)) {
                return (0, responseHandler_1.sendBadRequestResponse)(res, "Invalid userId");
            }
            resolvedUserId = parsedUserId;
        }
        else if (typeof username === 'string' && username.trim().length > 0) {
            const user = yield UserService.getUserByUsername(username.trim());
            if (!user) {
                return (0, responseHandler_1.sendBadRequestResponse)(res, "User not found");
            }
            resolvedUserId = user.id;
        }
        if (!resolvedUserId) {
            return (0, responseHandler_1.sendBadRequestResponse)(res, "Either userId or username is required");
        }
        const member = yield ProjectService.addOrUpdateProjectMember(projectId, resolvedUserId, role);
        return (0, responseHandler_1.sendSuccessResponse)(res, member);
    }
    catch (error) {
        next(error);
    }
});
exports.upsertProjectMember = upsertProjectMember;
const listMembers = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const projectId = Number(req.params.projectId);
        if (Number.isNaN(projectId)) {
            return (0, responseHandler_1.sendBadRequestResponse)(res, "Invalid ProjectID");
        }
        const members = yield ProjectService.listProjectMembers(projectId);
        return (0, responseHandler_1.sendSuccessResponse)(res, members);
    }
    catch (error) {
        next(error);
    }
});
exports.listMembers = listMembers;
const removeMember = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const projectId = Number(req.params.projectId);
        const userId = Number(req.params.userId);
        if (Number.isNaN(projectId) || Number.isNaN(userId)) {
            return (0, responseHandler_1.sendBadRequestResponse)(res, 'Invalid projectId or userId');
        }
        yield ProjectService.removeProjectMember(projectId, userId);
        return (0, responseHandler_1.sendSuccessNoDataResponse)(res, 'Member removed');
    }
    catch (error) {
        next(error);
    }
});
exports.removeMember = removeMember;
// export const getprojects = async (req: Request, res:Response, next: NextFunction) => {
//     try {
//         const projectId = parseInt(req.params.id as string, 10);
//         const boards = await BoardService.getBoardsByProject(projectId);
//         return sendSuccessResponse(res, boards);
//     } catch (error){
//         next(error);
//     }
// };
