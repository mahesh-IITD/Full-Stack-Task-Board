import express, { Express, Request, Response } from "express";
import { config } from "dotenv";
import cors from "cors";
//import routes from "./routes";

config();


const app: Express = express();
const port = process.env.PORT || 8080;

// app.use(
//     cors({
//         origin: process.env.HOST_URL || "*",
//     })
// );


import authRoutes from './routes/auth.routes'
import userRoutes from './routes/user.routes'
import taskRoutes from './routes/task.routes'

app.use(express.json());

//Routes
app.use("/auth", authRoutes);
app.use("/users", userRoutes);
app.use("/tasks", taskRoutes);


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


//middleware
//app.use(cors({
    origin: process.env.HOST_URL || "*"
//}))

//app.use ("/api", bookRouter)
// app.use ("/api", routes)

//basic endpoint
//Get,post,put,delete,patch
// app.get("/", (req: Request,res: Response) => {
//     console.log("Request received")
//     //res.send("Hello World")
//     res.json({
//         message: "Hello World",
//         sucess : true
//     })
//  })

//4. listen a port
// app.listen(port,() => console.log(`Server running on port ${port}`))