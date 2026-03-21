import express, { Express, Request, Response } from "express";
import { config } from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";


config();

const app: Express = express();
const port = process.env.PORT || 8080;

app.use(cookieParser());

// app.use(
//     cors({
//         origin: process.env.HOST_URL || "*",
//     })
// );


import authRoutes from './routes/auth.routes'
import userRoutes from './routes/user.routes'
import taskRoutes from './routes/task.routes'
import projectRoutes from './routes/project.routes'
import boardRoutes from './routes/boards.routes'
// import commentRoutes from './routes/comment.routes'
// import notificationRoutes from './routes/notification.routes'

app.use(express.json());

//Routes
app.use("/auth", authRoutes);
app.use("/users", userRoutes);
app.use("/tasks", taskRoutes);
app.use("/projects", projectRoutes);
app.use("/boards", boardRoutes);
// app.use("/comments", commentRoutes);
// app.use("/notifications", notificationRoutes);


import { notFoundHandler } from "./middlewares/notfound";
import { errorHandler } from "./middlewares/error-handler";
//Middlewares
app.use(notFoundHandler);
app.use(errorHandler);








//app.use("/api", routes);

app.get("/", (_req: Request, res: Response) => {
    res.status(200).json({
        success: true,
        message: "Task Board Backend Running",
    });
});

app.listen(port, () => {
//     console.log(`Server running on port ${port}`);
// });// app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});