import express from 'express';
import * as BoardController from '../controllers/board.controller';
import { protectUser } from '../middlewares/user-mware';
import { requireGlobalAdmin, requireProjectRole } from '../middlewares/rbac';

const router = express.Router();

// Acess : Private
// POST : Create a new board
router.post('/', protectUser, requireProjectRole('ADMIN'), BoardController.createBoard);

// Acess : Private
// GET : get board
router.get( '/project/:projectId', protectUser, requireProjectRole('VIEWER'), BoardController.getBoards);

// Acess : Private
// POST :add column
router.post( '/:boardId/columns', protectUser, requireProjectRole('ADMIN'), BoardController.addColumn);

// Acess : Private
// PATCH : rename column
router.patch( '/columns/:columnId', protectUser, requireProjectRole('ADMIN'), BoardController.renameColumn);

// Acess : Private
// PATCH : update Column Wip
router.patch( '/columns/:columnId/wip-limit', protectUser, requireProjectRole('ADMIN'), BoardController.updateColumnWip);

// Acess : Private
// PATCH : reorder boards column
router.patch( '/:boardId/columns/reorder', protectUser, requireProjectRole('ADMIN'), BoardController.reorderBoardColumns);

// Acess : Private
// DELETE : delete column
router.delete( '/columns/:columnId', protectUser, requireProjectRole('ADMIN'), BoardController.deleteColumn);


export default router;