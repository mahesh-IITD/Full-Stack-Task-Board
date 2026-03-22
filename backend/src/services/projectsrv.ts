import {db} from '../utils/db.server';

export const createProject = async (data: {name: string,description?: string,ownerId: number}) => {
  const project = await db.$transaction(async (tx) => {
    const createdProject = await tx.project.create({
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });

    await tx.projectMember.create({
      data: {
        projectId: createdProject.id,
        userId: data.ownerId,
        role: 'ADMIN'
      },
    });

    const board = await tx.board.create({
      data: {
        name: `${createdProject.name} Board`,
        projectId: createdProject.id,
      },
    });

    await tx.boardColumn.createMany({
      data: [
        { boardId: board.id, name: 'To Do', position: 1 },
        { boardId: board.id, name: 'In Progress', position: 2 },
        { boardId: board.id, name: 'Review', position: 3 },
        { boardId: board.id, name: 'Done', position: 4 },
      ],
    });

    return createdProject;
  });

  return project;
};

export const getProjects = async () => {
  return db.project.findMany({
    where: { archivedAt: null },
    include: {
     boards: true,
     members: {
      include: {
        user: {
          select : { id: true, username:true, email:true,avatarUrl:true},
        },
      },
     },
    }
  });
};

export const getProjectById = async (id:number) => {
  return db.project.findUnique({
    where: { id },
    include: {
     boards: true,
     members: {
      include: {
        user: {
          select : { id: true, username:true, email:true,avatarUrl:true},
        },
      },
     },
    }
  });
};

export const updateProjectById = async (id: number, data: {name?:string; description?: string; ownerId?: number}) => {
  return db.project.update({
    where: { id },
    data,
  });
};

export const archiveProjectById = async (id: number) => {
  return db.project.update({
    where: { id },
    data: {archivedAt: new Date()},
  });
};

export const addOrUpdateProjectMember = async (projectId: number, userId: number, role: 'ADMIN' | 'MEMBER' | 'VIEWER') => {
  return db.projectMember.upsert({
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
};

export const listProjectMembers = async (projectId: number) => {
  return db.projectMember.findMany({
    where: { projectId },
    include: {
      user: {
        select: {id: true, username:true, email:true, avatarUrl:true},
      },
    },
  });
};

export const removeProjectMember = async (projectId: number, userId: number) => {
  return db.projectMember.delete({
    where: {
      userId_projectId: {
        userId,
        projectId,
      },
    },
  });
};