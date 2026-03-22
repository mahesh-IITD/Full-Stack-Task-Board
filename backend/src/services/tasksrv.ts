import { db } from "../utils/db.server";

export const allowedTransitions: Record<string, string[]> = {
  TODO: ["IN_PROGRESS"],
  IN_PROGRESS: ["TODO", "REVIEW", "DONE"],
  REVIEW: ["IN_PROGRESS", "DONE"],
  DONE: ["REVIEW"],
};

export const toStatusFromColumnName = (
  columnName: string
): "TODO" | "IN_PROGRESS" | "REVIEW" | "DONE" => {
  const normalized = columnName.trim().toLowerCase();

  if (normalized === "to do") return "TODO";
  if (normalized === "in progress") return "IN_PROGRESS";
  if (normalized === "review") return "REVIEW";
  if (normalized === "done") return "DONE";

  return "TODO";
};

export const isValidStatusTransition = (fromStatus: string, toStatus: string): boolean => {
  const validNext = allowedTransitions[fromStatus] || [];
  return validNext.includes(toStatus);
};

const createTaskHistory = async (taskId: number, action: string, oldAction?: string | null, newAction?: string | null, actorId?: number ) => {
  await db.taskHistory.create({
    data: {
      taskId,
      action,
      oldAction: oldAction || undefined,
      newAction: newAction || undefined,
      actorId,
    },
  });
};

const createNotification = async (userId: number, message: string) => {
  await db.notification.create({
    data: { userId, message },
  });
};

const resolveAssigneeId = async (
  assigneeId?: number | null,
  assigneeUsername?: string
): Promise<number | null | undefined> => {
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

  const assignee = await db.user.findFirst({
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
};

const checkWipLimit = async (columnId: number) => {
  const column = await db.boardColumn.findUnique({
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
};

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
  assigneeUsername?: string;
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  status?: 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE';
  type: 'STORY' | 'TASK' | 'BUG';
  parentId?: number;
  dueDate?: Date;
  columnId?: number;
  position?: number;
}) => {
    const {
      assigneeUsername,
      assigneeId,
      ...taskData
    } = data;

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


  const board = await db.board.findUnique({
    where: { id: data.boardId },
    include: { columns: { orderBy: { position: "asc" } } },
  });

  if (!board) {
    throw new Error("Board not Found");
  }

  const destinationColumnId = data.columnId || board.columns[0]?.id;
  if (!destinationColumnId) {
    throw new Error("Board has No Columns");
  }

  const destinationColumn = await checkWipLimit(destinationColumnId);

  const latestTask = await db.task.findFirst({
    where: { columnId: destinationColumnId },
    orderBy: { position: "desc" },
  });

  const nextPosition = (latestTask?.position || 0) + 1;

  const status = data.status || toStatusFromColumnName(destinationColumn.name);
  const resolvedAssigneeId = await resolveAssigneeId(assigneeId, assigneeUsername);

  const createdTask = await db.task.create({
    data: {
      ...taskData,
      assigneeId: resolvedAssigneeId === undefined ? undefined : resolvedAssigneeId,
      columnId: destinationColumnId,
      status,
      position: taskData.position || nextPosition,
    },
    include: {
      assignee: true,
      reporter: true,
    },
  });

  if (createdTask.assigneeId) {
    await createNotification(
      createdTask.assigneeId,
      `Task assigned: ${createdTask.title}`
    );
  }

  return createdTask;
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

export const updateTaskByID = async (id: number, data: any, actorId:number) => {
  const existingTask = await db.task.findUnique({
    where: { id },
    include: { column:true, children:true },
  });

  if (!existingTask) {
    throw new Error("Task not found");
  }

  if(existingTask.type === "STORY" && data.columnId && data.columnId !== existingTask.columnId) {
    throw new Error("Story can't go colmns directly");
  }

  if(existingTask.type === "STORY" && data.status){
    const DoneChild = existingTask.children.some((child:{status:string})=>child.status === "DONE")
    if(data.status === "TODO" && DoneChild){
      throw new Error('Story status is incompatible with children states')
    }
  }

  if (data.status && data.status !== existingTask.status) {
    if (!isValidStatusTransition(existingTask.status, data.status)) {
      throw new Error( `Invalid transition ${existingTask.status} → ${data.status}`);
    }
  }

  let resolvedStatus = data.status;
  const resolvedAssigneeId = await resolveAssigneeId(data.assigneeId, data.assigneeUsername);

  if (data.columnId && data.columnId !== existingTask.columnId) {
    const destinationColumn = await checkWipLimit(data.columnId);
    resolvedStatus = toStatusFromColumnName(destinationColumn.name);
  }

  const updatePayload: {
    title?: string;
    description?: string;
    dueDate?: Date;
    priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
    status?: 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE';
    assigneeId?: number | null;
    parentId?: number | null;
    columnId?: number;
    resolvedAt?: Date | null;
    doneAt?: Date | null;
    closedAt?: Date | null;
  } = {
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

  const nextStatus = resolvedStatus ?? existingTask.status;
  if(nextStatus === 'DONE') {
    updatePayload.resolvedAt = existingTask.resolvedAt || new Date();
    updatePayload.doneAt = existingTask.doneAt || new Date();
    updatePayload.closedAt = existingTask.closedAt || new Date();
  }

  const updatedTask = await db.task.update({
    where: { id },
    data: updatePayload,
  });

  if(existingTask.status !== updatedTask.status){
    await createTaskHistory(id, 'STATUS_CHANGED', existingTask.status, updatedTask.status, actorId);
    if(updatedTask.assigneeId){
      await createNotification(updatedTask.assigneeId, `Task status updated to ${updatedTask.status}`)
    }
  }

  if (existingTask.assigneeId !== updatedTask.assigneeId) {
    await createTaskHistory(
      id,
      'ASSIGNEE_CHANGED',
      existingTask.assigneeId ? String(existingTask.assigneeId) : null,
      updatedTask.assigneeId ? String(updatedTask.assigneeId) : null,
      actorId
    );

    if (updatedTask.assigneeId) {
    await createNotification( updatedTask.assigneeId, `Task assigned: ${updatedTask.title}`);
    }
  }

  if (updatedTask.parentId) {
    await updateParentStatus(updatedTask.parentId);
  }

  return updatedTask;
};


export const deleteTaskByID = async (id: number, actorId?: number) => {
  const existingTask = await db.task.findUnique({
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

  await db.$transaction(async (tx) => {
    if (existingTask.type === 'STORY' && existingTask.children.length > 0) {
      const childTaskIds = existingTask.children.map((child) => child.id);

      await tx.taskHistory.deleteMany({
        where: { taskId: { in: childTaskIds } },
      });

      await tx.comment.deleteMany({
        where: { taskId: { in: childTaskIds } },
      });

      await tx.task.deleteMany({
        where: { id: { in: childTaskIds } },
      });
    }

    await tx.taskHistory.deleteMany({
      where: { taskId: id },
    });

    await tx.comment.deleteMany({
      where: { taskId: id },
    });

    await tx.task.delete({
      where: { id },
    });
  });

  const recipients = new Set<number>();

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
    await Promise.all(
      Array.from(recipients).map((recipientId) =>
        createNotification(recipientId, message).catch((e) => {
          console.error(`Notification failed for user ${recipientId}:`, e);
        })
      )
    );
  } catch (error) {
    console.error('Error sending delete notifications:', error);
  }
};

