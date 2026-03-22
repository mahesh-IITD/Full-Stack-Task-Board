import { PrismaClient } from "../generated/prisma/client";

let db: PrismaClient;

declare global {
    var __db: PrismaClient | undefined;
}

//if not found prisma create new prisma db
if(!global.__db) {
    global.__db = new PrismaClient();
}

db = global.__db;

export { db };