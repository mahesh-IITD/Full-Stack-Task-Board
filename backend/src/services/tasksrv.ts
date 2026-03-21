import { db } from "../utils/db.server";


export const getTasksByBoard = async (boardId: number) => {
    return db.task.findMany({
        where: { boardId },
        include: {
            assignee: true,
            reporter: true,
            comments: true,
            column: true,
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
            column: true,
        },
    });
};


export const createTask = async (data: {
  title: string;
  description?: string;
  boardId: number;
  reporterId: number;
  assigneeId?: number;
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  status?: 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE';
  type: 'STORY' | 'TASK' | 'BUG';
  parentId?: number;
  dueDate?: Date;
  columnId?: number;
  position?: number;
}) => {
    if (data.parentId) {
      const parent = await db.task.findUnique({
        where: { id: data.parentId },
      });

    if (!parent) {
        throw new Error("Parent not found 😭");
      }

    if (parent.type !== "STORY") {
        throw new Error("Parent must be a STORY 😀");
      }
  }


  return db.task.create({
    data,
  });
};

const updateParentStatus = async (parentId: number) => {
  const children = await db.task.findMany({
    where: { parentId },
  });

  if (children.length === 0) return;

  const allDone = children.every((child: { status: string }) => child.status === "DONE");
  const allTodo = children.every((child: { status: string }) => child.status === 'TODO');

  await db.task.update({
    where: { id: parentId },
    data: {
      status: allDone ? 'DONE' : allTodo ? 'TODO' : 'IN_PROGRESS',
    },
  });
};

export const updateTaskByID = async (id: number, data: any) => {
  const updatedTask = await db.task.update({
    where: {id},
    data,
  })
  if (updatedTask.parentId) {
    await updateParentStatus(updatedTask.parentId);
  }
  return updatedTask;
};


export const deleteTaskByID = async (id: number) => {
  return db.task.delete({
    where: { id },
  });
};