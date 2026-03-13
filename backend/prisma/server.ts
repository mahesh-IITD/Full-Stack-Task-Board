import express, {Express, Request, Response} from "express";
import cors from "cors";
import morgan from "morgan";
import {prisma} from "./lib/prisma";

const app = express();

//cors for cross origin reqest(from any browser)
app.use(cors());
//Morgan for Server ki HTTP requests ka log(record), Debbuging, API Performance Check, Development monitoring
app.use(morgan("tiny"));
//incoming requests in json format
app.use(express.json());

app.get("/user", async (req,res) => {
    const user = await prisma.user.findMany();
    res.json(user);
});

export default app;
