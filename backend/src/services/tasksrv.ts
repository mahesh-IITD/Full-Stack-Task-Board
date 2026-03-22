import { db } from "../utils/db.server";

const allowedTransitions: Record<string, string[]> = {
  TODO: ["IN_PROGRESS"],
  IN_PROGRESS: ["REVIEW", "DONE"],
  REVIEW: ["IN_PROGRESS", "DONE"],
  DONE: ["REVIEW"],
};

const toStatusFromColumnName = (
  columnName: string
): "TODO" | "IN_PROGRESS" | "REVIEW" | "DONE" => {
  const normalized = columnName.trim().toLowerCase();

  if (normalized === "to do") return "TODO";
  if (normalized === "in progress") return "IN_PROGRESS";
  if (normalized === "review") return "REVIEW";
  if (normalized === "done") return "DONE";

  return "TODO";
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

  const createdTask = await db.task.create({
    data: {
      ...data,
      columnId: destinationColumnId,
      status,
      position: data.position || nextPosition,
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
    const validNext = allowedTransitions[existingTask.status] || [];
    if (!validNext.includes(data.status)) {
      throw new Error( `Invalid transition ${existingTask.status} → ${data.status}`);
    }
  }

  let resolvedStatus = data.status;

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
    columnId?: number;
    resolvedAt?: Date | null;
    doneAt?: Date | null;
    closedAt?: Date | null;
  } = {
    title: data.title,
    description: data.description,
    dueDate: data.dueDate,
    priority: data.priority,
    assigneeId: data.assigneeId,
    columnId: data.columnId,
    status: resolvedStatus,
  };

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


export const deleteTaskByID = async (id: number) => {
  return db.task.delete({
    where: { id },
  });
};

