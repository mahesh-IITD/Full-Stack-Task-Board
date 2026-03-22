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
- Each project has one or more boards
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


