import express from 'express';
import * as ProjectController from '../controllers/project.controller';
import { protectUser } from '../middlewares/user-mware';
import { requireGlobalAdmin, requireProjectRole } from '../middlewares/rbac';

const router = express.Router();

// // Acess : Private
// // GET : Get List of projects
router.get('/', protectUser, ProjectController.listProjects);


// Acess : Private
// POST : Create a new project
router.post('/', protectUser, requireGlobalAdmin, ProjectController.createProject);

// Acess : Private
// GET : get a project
router.get( '/:projectId', protectUser, requireProjectRole('VIEWER'), ProjectController.getProject);

// Acess : Private
// PUT : update project
router.put( '/:projectId', protectUser, requireProjectRole('ADMIN'), ProjectController.updateProject);

// Acess : Private
// PATCH : archieve project
router.patch( '/:projectId/archive', protectUser, requireProjectRole('ADMIN'), ProjectController.archiveProject);

// Acess : Private
// GET : list project members 
router.get( '/:projectId/members', protectUser, requireProjectRole('VIEWER'), ProjectController.listMembers);

// Acess : Private
// PUT : add/update project member
router.put( '/:projectId/members', protectUser, requireProjectRole('ADMIN'), ProjectController.upsertProjectMember);

// Acess : Private
// DELETE : remove project member
router.delete( '/:projectId/members/:userId', protectUser, requireProjectRole('ADMIN'), ProjectController.removeMember);

export default router;