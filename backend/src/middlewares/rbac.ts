import { NextFunction, Request, Response } from 'express';
import { sendBadRequestResponse, sendForbiddenResponse, sendUnauthorizedResponse } from '../utils/responseHandler';
import { db } from '../utils/db.server';

const roleWeight: Record<'VIEWER' | 'MEMBER' | 'ADMIN', number> = {
  VIEWER: 1,
  MEMBER: 2,
  ADMIN: 3,
};

const parseId = (value: unknown): number | null => {
  if (value === undefined || value === null || value === '') {
    return null;
  }
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    return null;
  }
  return parsed;
};

const parseProjectId = async (request: Request): Promise<number | null> => {
  const candidate =
    request.params.projectId ||
    request.body?.projectId ||
    request.query.projectId;

  const projectId = parseId(candidate);
  if (projectId) {
    return projectId;
  }

  const boardId = parseId(request.params.boardId || request.body?.boardId);
  if (boardId) {
    const board = await db.board.findUnique({ where: { id: boardId } });
    return board?.projectId || null;
  }

  const columnId = parseId(request.params.columnId || request.body?.columnId);
  if (columnId) {
    const column = await db.boardColumn.findUnique({
      where: { id: columnId },
      include: { board: true },
    });
    return column?.board?.projectId || null;
  }

  const taskCandidate =
    request.params.taskId ||
    (request.baseUrl.includes('/tasks') ? request.params.id : undefined) ||
    request.body?.taskId;
  const taskId = parseId(taskCandidate);
  if (taskId) {
    const task = await db.task.findUnique({
      where: { id: taskId },
      include: { board: true },
    });
    return task?.board?.projectId || null;
  }

  return null;
};

export const requireGlobalAdmin = async (request: Request, response: Response, next: NextFunction) => {
  if (!request.user?.id) {
    return sendUnauthorizedResponse(response, 'Unauthorized');
  }

  const user = await db.user.findUnique({ where: { id: request.user.id } });
  if (!user || user.globalRole !== 'GLOBAL_ADMIN') {
    return sendForbiddenResponse(response, 'Global admin access required');
  }

  next();
};

export const requireProjectRole = (minimumRole: 'VIEWER' | 'MEMBER' | 'ADMIN') => {
  return async (request: Request, response: Response, next: NextFunction) => {
    if (!request.user?.id) {
      return sendUnauthorizedResponse(response, 'Unauthorized');
    }

    const projectId = await parseProjectId(request);
    if (!projectId) {
      return sendBadRequestResponse(response, 'projectId is required');
    }

    const user = await db.user.findUnique({ where: { id: request.user.id } });
    if (user?.globalRole === 'GLOBAL_ADMIN') {
      return next();
    }

    const membership = await db.projectMember.findUnique({
      where: {
        userId_projectId: {
          userId: request.user.id,
          projectId,
        },
      },
    });

    if (!membership) {
      return sendForbiddenResponse(response, 'Project membership required');
    }

    const memberRole = membership.role as 'VIEWER' | 'MEMBER' | 'ADMIN';
    if (roleWeight[memberRole] < roleWeight[minimumRole]) {
      return sendForbiddenResponse(response, `${minimumRole} role required`);
    }

    return next();
  };
};
