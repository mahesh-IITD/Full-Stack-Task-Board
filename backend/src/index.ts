import express, { Express, Request, Response } from "express";
import { config } from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";
import fs from "fs";

import authRoutes from "./routes/auth.routes";
import userRoutes from "./routes/user.routes";
import taskRoutes from "./routes/task.routes";
import projectRoutes from "./routes/project.routes";
import boardRoutes from "./routes/boards.routes";
import commentRoutes from "./routes/comment.routes";
import notificationRoutes from "./routes/notification.routes";
import { notFoundHandler } from "./middlewares/notfound";
import { errorHandler } from "./middlewares/error-handler";

config();

const app: Express = express();
const port = process.env.PORT || 8080;
const allowedOrigin = process.env.HOST_URL || "http://localhost:3030";

app.use(cookieParser());

app.use(
  cors({
    origin: allowedOrigin,
    credentials: true,
  })
);

app.use(express.json());

//Routes
app.use("/auth", authRoutes);
app.use("/users", userRoutes);
app.use("/tasks", taskRoutes);
app.use("/projects", projectRoutes);
app.use("/boards", boardRoutes);
app.use("/comments", commentRoutes);
app.use("/notifications", notificationRoutes);

app.get("/backend", (_req: Request, res: Response) => {
  res.status(200).send(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Task Board Backend</title>
    <style>
      :root {
        color-scheme: dark;
      }
      * {
        box-sizing: border-box;
      }
      body {
        margin: 0;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        background: radial-gradient(circle at 10% 10%, #1f2a44 0%, #0b1220 45%, #060b16 100%);
        color: #e6eefc;
        min-height: 100vh;
      }
      .container {
        max-width: 1100px;
        margin: 0 auto;
        padding: 32px 20px 56px;
      }
      .hero {
        background: rgba(13, 22, 41, 0.82);
        border: 1px solid rgba(145, 175, 230, 0.2);
        border-radius: 16px;
        padding: 24px;
        margin-bottom: 18px;
      }
      .title {
        margin: 0 0 8px;
        font-size: 30px;
        font-weight: 700;
      }
      .subtitle {
        margin: 0;
        color: #a8bcdf;
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 12px;
        margin: 14px 0 20px;
      }
      .card {
        background: rgba(12, 20, 38, 0.85);
        border: 1px solid rgba(145, 175, 230, 0.17);
        border-radius: 14px;
        padding: 14px;
      }
      .label {
        color: #9fb3d8;
        font-size: 12px;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        margin-bottom: 6px;
      }
      .value {
        font-size: 16px;
        font-weight: 600;
      }
      .dot {
        width: 10px;
        height: 10px;
        display: inline-block;
        border-radius: 999px;
        margin-right: 8px;
        background: #2ed573;
      }
      h2 {
        margin: 14px 0 8px;
        font-size: 20px;
      }
      table {
        width: 100%;
        border-collapse: collapse;
        background: rgba(12, 20, 38, 0.85);
        border: 1px solid rgba(145, 175, 230, 0.17);
        border-radius: 14px;
        overflow: hidden;
      }
      th,
      td {
        padding: 12px;
        border-bottom: 1px solid rgba(145, 175, 230, 0.12);
        text-align: left;
      }
      th {
        font-size: 12px;
        text-transform: uppercase;
        letter-spacing: 0.07em;
        color: #9fb3d8;
      }
      code {
        color: #9fd1ff;
      }
      a {
        color: #8bc7ff;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="hero">
        <h1 class="title">Task Board Backend Panel</h1>
        <p class="subtitle">Backend status and API route summary.</p>
        <div class="grid">
          <div class="card">
            <div class="label">Service</div>
            <div class="value"><span class="dot"></span>Running</div>
          </div>
          <div class="card">
            <div class="label">Port</div>
            <div class="value">${port}</div>
          </div>
          <div class="card">
            <div class="label">Health</div>
            <div class="value"><a href="/health">/health</a></div>
          </div>
          <div class="card">
            <div class="label">Frontend</div>
            <div class="value"><a href="/">Open App</a></div>
          </div>
        </div>
      </div>

      <h2>API Endpoints</h2>
      <table>
        <thead>
          <tr>
            <th>Module</th>
            <th>Base Route</th>
          </tr>
        </thead>
        <tbody>
          <tr><td>Auth</td><td><code>/auth</code></td></tr>
          <tr><td>Users</td><td><code>/users</code></td></tr>
          <tr><td>Projects</td><td><code>/projects</code></td></tr>
          <tr><td>Boards</td><td><code>/boards</code></td></tr>
          <tr><td>Tasks</td><td><code>/tasks</code></td></tr>
          <tr><td>Comments</td><td><code>/comments</code></td></tr>
          <tr><td>Notifications</td><td><code>/notifications</code></td></tr>
        </tbody>
      </table>
    </div>
  </body>
</html>`);
});

app.get(/^\/backend\/+(.+)$/, (req: Request, res: Response, next) => {
  const matchedPath = (req.params as Record<string, string>)["0"];
  const normalizedPath = `/${String(matchedPath || "").replace(/^\/+/, "")}`;
  const apiPrefixes = [
    "/auth",
    "/users",
    "/tasks",
    "/projects",
    "/boards",
    "/comments",
    "/notifications",
    "/health",
  ];

  const isApiRoute = apiPrefixes.some(
    (prefix) => normalizedPath === prefix || normalizedPath.startsWith(`${prefix}/`)
  );

  if (!isApiRoute) {
    return next();
  }

  return res.redirect(302, normalizedPath);
});

const frontendDistPath = path.resolve(__dirname, "../../frontend/dist");
const frontendIndexPath = path.join(frontendDistPath, "index.html");
const hasFrontendBuild = fs.existsSync(frontendIndexPath);

if (hasFrontendBuild) {
  const apiPrefixes = [
    "/backend",
    "/health",
    "/auth",
    "/users",
    "/tasks",
    "/projects",
    "/boards",
    "/comments",
    "/notifications",
  ];

  app.use(express.static(frontendDistPath));

  app.use((req: Request, res: Response, next) => {
    if (req.method !== "GET") {
      return next();
    }

    const isApiRoute = apiPrefixes.some(
      (prefix) => req.path === prefix || req.path.startsWith(`${prefix}/`)
    );

    if (isApiRoute) {
      return next();
    }

    return res.sendFile(frontendIndexPath);
  });
} else {
  app.get("/", (_req: Request, res: Response) => {
    res.status(200).json({
      success: true,
      message: "Task Board Backend Running",
    });
  });
}

app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "Task Board Backend Running",
  });
});

// Middlewares
app.use(notFoundHandler);
app.use(errorHandler);

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});