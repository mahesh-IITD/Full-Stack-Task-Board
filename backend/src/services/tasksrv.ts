import { db } from "../utils/db.server";


export const getTasksByBoard = async (boardId: number) => {
    return db.task.findMany({
        where: { boardId },
        include: {
            assignee: true,
            reporter: true,
            comments: true,
        },
    });
};

export const getTasksByID = async (id: number) => {
    return db.task.findUnique({
        where: { id },
        include: {
            assignee: true,
            reporter: true,
            comments: true,
            history: true,
            children: true,
        },
    });
};


export const createTask = async (data: {
  title: string;
  description?: string;
  boardId: number;
  reporterId: number;
  assigneeId?: number;
  priority?: any;
  status?: any;
  type: any;
  parentId?: number;
  dueDate?: Date;
}) => {
  if (data.parentId) {
    const parent = await db.task.findUnique({
      where: { id: data.parentId },
    });

  if (!parent || parent.type !== "STORY") {
      throw new Error("Parent must be a STORY");
    }
  }
  return db.task.create({
    data,
  });
};

export const updateTaskByID = async (
  id: number,
  data: {
    title?: string;
    description?: string;
    status?: any;
    priority?: any;
    assigneeId?: number;
    dueDate?: Date;
  }
) => {
  return db.task.update({
    where: { id },
    data,
  });
};


export const deleteTaskByID = async (id: number) => {
  return db.task.delete({
    where: { id },
  });
};