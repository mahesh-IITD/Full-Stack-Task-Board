import { NextFunction, Request, Response } from "express";
import * as ProjectService from '../services/projectsrv';
import * as UserService from '../services/usersrv';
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
    const { userId, username, role } = req.body;

    if (Number.isNaN(projectId) || !role) {
      return sendBadRequestResponse(
        res,
        "projectId and role are required"
      );
    }

    const allowedRoles = ["ADMIN", "MEMBER", "VIEWER"];

    if (!allowedRoles.includes(role)) {
      return sendBadRequestResponse(res, "Invalid role");
    }

    let resolvedUserId: number | null = null;

    if (userId !== undefined && userId !== null && userId !== '') {
      const parsedUserId = Number(userId);
      if (Number.isNaN(parsedUserId)) {
        return sendBadRequestResponse(res, "Invalid userId");
      }
      resolvedUserId = parsedUserId;
    } else if (typeof username === 'string' && username.trim().length > 0) {
      const user = await UserService.getUserByUsername(username.trim());
      if (!user) {
        return sendBadRequestResponse(res, "User not found");
      }
      resolvedUserId = user.id;
    }

    if (!resolvedUserId) {
      return sendBadRequestResponse(res, "Either userId or username is required");
    }

    const member = await ProjectService.addOrUpdateProjectMember(
      projectId,
      resolvedUserId,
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

export const removeMember = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const projectId = Number(req.params.projectId);
    const userId = Number(req.params.userId);

    if (Number.isNaN(projectId) || Number.isNaN(userId)) {
      return sendBadRequestResponse(res, 'Invalid projectId or userId');
    }

    await ProjectService.removeProjectMember(projectId, userId);
    return sendSuccessNoDataResponse(res, 'Member removed');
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