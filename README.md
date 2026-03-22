## Problem Statement: Task Board

A project management and issue-tracking application inspired by Jira task management system built using Typescript, React, Express, Prisma, and PostgreSQL . It enables teams to plan, track, and manage work using boards, issues, workflows, and more.

## TECH Used
- Backend: Express + Typescript
- DataBase/ORM: Prisma + PostgreSQL
- Auth: JWT(access+refresh token, HTTP only cookies)
- Validation: Zod(if used)


# Project Goals
• Provide a Kanban-style task tracking system
• Support projects, boards, issues, and workflows
• Enable team collaboration and role-based access
• Maintain auditability and traceability of changes

## Features

# Authentication & User Management
- User Signup & Login(email+password)
- Password Hashing By Using bcrypt
- JWT (JSON Web Tokens) for authentication (Access tokens stored in HTTP-only cookies)
- Implemented refresh token mechanism for session renewal
- Logout invalidate the refresh token

# Role-Based Access Control
There are two levels of roles:

- Global Roles:

• Global Admin: Can create projects, manage all users, and assign project-level roles

- Project-Level Roles (users can have different roles across different projects):

• Project Admin: Full access to project settings, can manage project members and edit workflows
• Project Member: Create and edit tasks, participate in projects
• Project Viewer: Read-only access to project and its tasks

# Projects
- Create, update, and archive projects
- Role-based access control (ADMIN, MEMBER, VIEWER)
- Assign users to projects
- Project-level permissions
- Project Metadata
    • Name
    • Description
    • Creation and modification timestamps

# Boards (Kanban Board)
- Each project automatically gets a default board with columns: To Do, In Progress, Review, Done
- Default columns: To Do, In Progress, Review, Done (customizable per board)
- Drag-and-drop tasks between columns
- Column-level WIP (Work In Progress) limits must be enforced — invalid moves should be blocked, not just warned
- Board Features
    • Add, rename, reorder, and delete columns
    • Visual feedback during drag operations
    • Only Project Admins can modify board workflows (add/rename/delete columns)

# Tasks/Issues
- Task Types (Hierarchical)
• Story: Parent item that contains related Tasks and Bugs (not directly movable across columns)
• Task: Standard work item, can be linked to a Story as a child
• Bug: Issue to be fixed, can be linked to a Story as a child
- Parent-child relationships enforced
- Task Fields
    • Title
    • Description
    • Status (based on workflow)
    • Priority (Low, Medium, High, Critical)
    • Assignee (team member assigned to task)
    • Reporter (user who created the task)
    • Due date
- Task Operations
    • Create, edit, and delete tasks
    • Move tasks between columns
    • Change task status, priority, and assignment
    • Task details view with full information
- Status transitions validation

# Workflow & Lifecycle
- Configurable workflows per board
- Valid status transitions (e.g., To Do → In Progress → Done)
- Invalid status transitions blocked
- Audit Trail
    The following events logged for each task:
    • Status changes (with old and new status)
    • Assignee changes (with old and new assignee)
    • Comments added/edited/deleted
- Timestamps: 
    • createdAt, updatedAt, resolvedAt, doneAt

# Comments
- Add,Edit,Delete own comments
- Comment threads on tasks based
- Comment Mentions: using user @username id
- Activity timeline per task showing all changes and comments(history)
- Rich text support comments

# Notifications
- Triggered on :
    • Task assigned to user
    • Task status changed
    • Comment added to task
    • User mentioned in comment
- In-app notifications with notification center
- Stored in DB(persistent)
- Mark as read
- Notification history be viewable

# Audit Trail
- Tracks:
    • Status changes
    • Assignee changes
    • Comment action
- Stored with timestamps


## API Route Summary

Base URL:   
    App (served by backend): `http://localhost:3000`
    Frontend Dev (Vite): `http://localhost:5173`
    Backend API: `http://localhost:3000`

### Auth (`/auth`)
- `POST /auth/signup`
- `POST /auth/login`
- `POST /auth/refresh`
- `POST /auth/logout`
- `GET /auth/profile`
- `PATCH /auth/profile`

### Users (`/users`)
- `GET /users`
- `GET /users/:id`
- `POST /users`
- `PUT /users/:id`
- `DELETE /users/:id`

### Projects (`/projects`)
- `GET /projects`
- `POST /projects`
- `GET /projects/:projectId`
- `PUT /projects:/projectId`
- `PATCH /projects/:projectId/archive`
- `GET /projects/:projectId/members`
- `PUT /projects/:projectId/members`
- `DELETE /projects/:projectId/members/:userId`

### Boards (`/boards`)
- `POST /boards`
- `GET /boards/project/:projectId`
- `POST /boards/:boardId/columns`
- `PATCH /boards/columns/:columnId`
- `PATCH /boards/columns/:columnId/wip-limit`
- `PATCH /boards/:boardId/columns/reorder`
- `DELETE /boards/columns/:columnId`

### Tasks (`/tasks`)
- `GET /tasks/board/:boardId`
- `GET /tasks/:id`
- `POST /tasks`
- `PUT /tasks/:id`
- `DELETE /tasks/:id`

### Comments (`/comments`)
- `GET /comments/task/:taskId`
- `POST /comments`
- `PUT /comments/:commentId`
- `DELETE /comments/:commentId`

### Notification (`/notifications`)
- `GET /notifications`
- `PATCH /notifications/:id/read`

## Local Setup

### Requirements
- Node.js `>=20.19` for Vite 8 frontend commands (`npm run dev`, `npm run build`)
- npm
- PostgreSQL (for backend Prisma datasource)

### Backend
1. `cd backend`
2. Create `.env` with at least:
    - `DATABASE_URL=<your_postgres_connection_string>`
    - `ACCESS_TOKEN_SECRET=<random_secret>`
    - `REFRESH_TOKEN_SECRET=<random_secret>`
    - `HOST_URL=http://localhost:5173`
    - `APP_ENV=development`
3. `npm install`
4. `npx prisma migrate deploy`
5. `npm run dev`

### Backend (Build + Run JS output)
If you want to run backend using compiled JS:
1. `cd backend`
2. `npx tsc`
3. `node dist/main.js`

To see dashboard on backend URL (`http://localhost:3000` or your backend port), first build frontend once:
1. `cd frontend`
2. `npm run build`

After this, backend serves `frontend/dist` and opening backend root URL shows the dashboard.

### Frontend
1. `cd frontend`
2. Create `.env` with:
    - `VITE_API_URL=http://localhost:3000`
3. `npm install`
4. `npm run dev`

### Backend Unit Tests
From `backend/` run:
- `npm test`


### Resources I Used
- https://www.atlassian.com/software/jira/guides/getting-started/introduction
- https://github.com/YounesseElkars/Express-Prisma-TypeScript
- https://github.com/0x1Luffy/Ecommerce_Backend/tree/main
- https://www.prisma.io/docs/prisma-orm/quickstart/prisma-postgres
- https://www.youtube.com/watch?v=1EQ9RD8NonE
- https://www.youtube.com/watch?v=ZgBdPqKVpEk&t=8432s
- https://www.atlassian.com/agile/kanban/boards
- https://www.youtube.com/watch?v=N_fm1B0k5k0&t=240s
- https://www.youtube.com/watch?v=Jzqv-xsxErk
