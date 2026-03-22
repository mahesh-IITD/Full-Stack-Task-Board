"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const dotenv_1 = require("dotenv");
const cors_1 = __importDefault(require("cors"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const user_routes_1 = __importDefault(require("./routes/user.routes"));
const task_routes_1 = __importDefault(require("./routes/task.routes"));
const project_routes_1 = __importDefault(require("./routes/project.routes"));
const boards_routes_1 = __importDefault(require("./routes/boards.routes"));
const comment_routes_1 = __importDefault(require("./routes/comment.routes"));
const notification_routes_1 = __importDefault(require("./routes/notification.routes"));
const notfound_1 = require("./middlewares/notfound");
const error_handler_1 = require("./middlewares/error-handler");
(0, dotenv_1.config)();
const app = (0, express_1.default)();
const port = process.env.PORT || 8080;
const allowedOrigin = process.env.HOST_URL || "http://localhost:3030";
app.use((0, cookie_parser_1.default)());
app.use((0, cors_1.default)({
    origin: allowedOrigin,
    credentials: true,
}));
app.use(express_1.default.json());
//Routes
app.use("/auth", auth_routes_1.default);
app.use("/users", user_routes_1.default);
app.use("/tasks", task_routes_1.default);
app.use("/projects", project_routes_1.default);
app.use("/boards", boards_routes_1.default);
app.use("/comments", comment_routes_1.default);
app.use("/notifications", notification_routes_1.default);
app.get("/backend", (_req, res) => {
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
app.get(/^\/backend\/+(.+)$/, (req, res, next) => {
    const matchedPath = req.params["0"];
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
    const isApiRoute = apiPrefixes.some((prefix) => normalizedPath === prefix || normalizedPath.startsWith(`${prefix}/`));
    if (!isApiRoute) {
        return next();
    }
    return res.redirect(302, normalizedPath);
});
const frontendDistPath = path_1.default.resolve(__dirname, "../../frontend/dist");
const frontendIndexPath = path_1.default.join(frontendDistPath, "index.html");
const hasFrontendBuild = fs_1.default.existsSync(frontendIndexPath);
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
    app.use(express_1.default.static(frontendDistPath));
    app.use((req, res, next) => {
        if (req.method !== "GET") {
            return next();
        }
        const isApiRoute = apiPrefixes.some((prefix) => req.path === prefix || req.path.startsWith(`${prefix}/`));
        if (isApiRoute) {
            return next();
        }
        return res.sendFile(frontendIndexPath);
    });
}
else {
    app.get("/", (_req, res) => {
        res.status(200).json({
            success: true,
            message: "Task Board Backend Running",
        });
    });
}
app.get("/health", (_req, res) => {
    res.status(200).json({
        success: true,
        message: "Task Board Backend Running",
    });
});
// Middlewares
app.use(notfound_1.notFoundHandler);
app.use(error_handler_1.errorHandler);
app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
