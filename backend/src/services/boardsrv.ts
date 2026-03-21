import { db } from "../utils/db.server";

export const createBoard = async (data: { name: string; projectId: number }) => {
  return db.board.create({ data });
};

export const getBoardsByProject = async (projectId: number) => {
  return db.board.findMany({
    where: { projectId },
    include: { tasks: true },
  });
};