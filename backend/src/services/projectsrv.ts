import { db } from "../utils/db.server";

export const createProject = async (data: any) => {
  return db.project.create({ data });
};

export const getProjects = async () => {
  return db.board.findMany({
    include: { boards: true, members: true },
  });
};