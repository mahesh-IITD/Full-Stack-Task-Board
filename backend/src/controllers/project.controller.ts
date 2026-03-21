import { NextFunction, Request, Response } from "express";
import * as ProjectService from '../services/projectsrv';
import { sendBadRequestResponse, sendNotFoundResponse, sendSuccessNoDataResponse, sendSuccessResponse } from '../utils/responseHandler';

export const createProject = async (req: Request, res:Response, next: NextFunction) => {
    try {
        const {name,description} = req.body;
        if(!name) {
            return sendBadRequestResponse(res, "Project name is Required")
        }
        if(!req.user?.id) {
            return sendBadRequestResponse(res, "Unauthorized")
        }
        const project = await ProjectService.createProject({
            name,
            description,
            ownerId: req.user.id,
        });
        return sendSuccessResponse(res, project, 201);
    } catch (error){
        next(error);
    }
};


export const listProjects = async (req:Request, res:Response, next:NextFunction) => {
    try {
        const projects = await ProjectService.getProjects();
        return sendSuccessResponse(res, projects);
    } catch (error) {
        next(error);
    }
};

export const getProject = async (req:Request, res:Response, next:NextFunction) => {
    try {
        const projectId = Number(req.params.projectId);
        if (Number.isNaN(projectId)) {
            return sendBadRequestResponse(res, "Invalid ProjectID")
        }
        const project = await ProjectService.getProjectById(projectId);

        if(!project) {
            return sendNotFoundResponse(res, "Project Not FOUND 🙂");
        }
        return sendSuccessResponse(res, project);
    } catch (error) {
        next(error);
    }
};

export const updateProject = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const projectId = Number(req.params.projectId);

    if (Number.isNaN(projectId)) {
      return sendBadRequestResponse(res, "Invalid projectId");
    }

    const { name, description, ownerId } = req.body;

    if (name === undefined && description === undefined && ownerId === undefined) {
      return sendBadRequestResponse(res, "At least one field is required");
    }

    const project = await ProjectService.updateProjectById(projectId, {
      name,
      description,
      ownerId,
    });

    return sendSuccessResponse(res, project);
  } catch (error) {
    next(error);
  }
};

export const archiveProject = async (req: Request, res: Response,next: NextFunction) => {
  try {
    const projectId = Number(req.params.projectId);

    if (Number.isNaN(projectId)) {
      return sendBadRequestResponse(res, "Invalid projectId");
    }

    await ProjectService.archiveProjectById(projectId);

    return sendSuccessNoDataResponse(res, "Project archived");
  } catch (error) {
    next(error);
  }
};

export const upsertProjectMember = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const projectId = Number(req.params.projectId);
    const { userId, role } = req.body;

    if (Number.isNaN(projectId) || !userId || !role) {
      return sendBadRequestResponse(
        res,
        "projectId, userId and role are required"
      );
    }

    const allowedRoles = ["ADMIN", "MEMBER", "VIEWER"];

    if (!allowedRoles.includes(role)) {
      return sendBadRequestResponse(res, "Invalid role");
    }

    const member = await ProjectService.addOrUpdateProjectMember(
      projectId,
      Number(userId),
      role
    );

    return sendSuccessResponse(res, member);
  } catch (error) {
    next(error);
  }
};

export const listMembers = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const projectId = Number(req.params.projectId);
        if(Number.isNaN(projectId)){
            return sendBadRequestResponse(res, "Invalid ProjectID");
        }
        const members = await ProjectService.listProjectMembers(projectId);
        return sendSuccessResponse(res, members);
    } catch (error) {
        next(error);
    }
};



// export const getprojects = async (req: Request, res:Response, next: NextFunction) => {
//     try {
//         const projectId = parseInt(req.params.id as string, 10);
//         const boards = await BoardService.getBoardsByProject(projectId);
//         return sendSuccessResponse(res, boards);
//     } catch (error){
//         next(error);
//     }
// };