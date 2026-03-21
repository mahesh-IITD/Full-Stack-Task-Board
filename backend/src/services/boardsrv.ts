import { db } from "../utils/db.server";

export const createBoard = async (data: { name: string; projectId: number }) => {
  const board = await db.board.create({
    data,
  });

  const defaultColumns = [
    { name: 'To Do', position: 1 },
    { name: 'In Progress', position: 2 },
    { name: 'Review', position: 3 },
    { name: 'Done', position: 4 },
  ];

  await db.boardColumn.createMany({
    data: defaultColumns.map((column) => ({
      boardId: board.id,
      name: column.name,
      position: column.position,
    })),
  });

  return db.board.findUnique({
    where: { id: board.id },
    include: {
      columns: { orderBy: { position: 'asc' } },
    },
  });
};

export const getBoardsByProject = async (projectId: number) => {
  return db.board.findMany({
    where: { projectId },
    include: {
      columns: {
        orderBy: { position: 'asc' },
        include: {
          tasks: true,
        },
      },
    },
  });
};

export const addBoardColumn = async (data: { boardId: number; name: string; wipLimit?: number }) => {
  const lastColumn = await db.boardColumn.findFirst({
    where: { boardId: data.boardId },
    orderBy: { position: 'desc' },
  });

  return db.boardColumn.create({
    data: {
      boardId: data.boardId,
      name: data.name,
      wipLimit: data.wipLimit,
      position: (lastColumn?.position || 0) + 1,
    },
  });
};

export const renameBoardColumn = async (columnId: number, name: string) => {
  return db.boardColumn.update({
    where: { id: columnId },
    data: { name },
  });
};

export const updateBoardColumnWipLimit = async (columnId: number, wipLimit: number | null) => {
  return db.boardColumn.update({
    where: { id: columnId },
    data: { wipLimit },
  });
};

export const reorderColumns = async (boardId: number, orderedColumnIds: number[]) => {
  const validColumns = await db.boardColumn.findMany({
    where: { boardId, id: { in: orderedColumnIds } },
    select: { id: true },
  });

  if (validColumns.length !== orderedColumnIds.length) {
    throw new Error('Invalid column ordering request');
  }

  await Promise.all(
    orderedColumnIds.map((columnId, index) =>
      db.boardColumn.update({
        where: { id: columnId },
        data: { position: index + 1 },
      })
    )
  );

  return db.boardColumn.findMany({
    where: { boardId },
    orderBy: { position: 'asc' },
  });
};

export const deleteBoardColumn = async (columnId: number) => {
  return db.boardColumn.delete({
    where: { id: columnId },
  });
};

export const getColumnById = async (columnId: number) => {
  return db.boardColumn.findUnique({
    where: { id: columnId },
    include: { tasks: true },
  });
};