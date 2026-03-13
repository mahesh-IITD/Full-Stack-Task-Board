import express, { Express, Request, Response } from "express";
import { config } from "dotenv";
import cors from "cors";
//import routes from "./routes";

config();

const app: Express = express();
const port = process.env.PORT || 8080;

app.use(
    cors({
        origin: process.env.HOST_URL || "*",
    })
);
app.use(express.json());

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