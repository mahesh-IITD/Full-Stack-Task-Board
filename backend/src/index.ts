//making a server
// 1. import exress
import express, {Express, Request, Response} from "express"
import { config } from "dotenv"
import cors from "cors"
import bookRouter from "./routes/bookRoute";
import routes from "./routes"

//2. initalize express
const app:Express = express()

config()

//3. define a port
const port = process.env.PORT || 8080



//middleware
app.use(cors({
    origin: process.env.HOST_URL || "*"
}))

//app.use ("/api", bookRouter)
app.use ("/api", routes)

//basic endpoint
//Get,post,put,delete,patch
app.get("/", (req: Request,res: Response) => {
    console.log("Request received")
    //res.send("Hello World")
    res.json({
        message: "Hello World",
        sucess : true
    })
 })

//4. listen a port
app.listen(port,() => console.log(`Server running on port ${port}`))