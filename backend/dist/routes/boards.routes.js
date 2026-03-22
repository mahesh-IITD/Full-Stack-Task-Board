"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const BoardController = __importStar(require("../controllers/board.controller"));
const user_mware_1 = require("../middlewares/user-mware");
const rbac_1 = require("../middlewares/rbac");
const router = express_1.default.Router();
// Acess : Private
// POST : Create a new board
router.post('/', user_mware_1.protectUser, (0, rbac_1.requireProjectRole)('ADMIN'), BoardController.createBoard);
// Acess : Private
// GET : get board
router.get('/project/:projectId', user_mware_1.protectUser, (0, rbac_1.requireProjectRole)('VIEWER'), BoardController.getBoards);
// Acess : Private
// POST :add column
router.post('/:boardId/columns', user_mware_1.protectUser, (0, rbac_1.requireProjectRole)('ADMIN'), BoardController.addColumn);
// Acess : Private
// PATCH : rename column
router.patch('/columns/:columnId', user_mware_1.protectUser, (0, rbac_1.requireProjectRole)('ADMIN'), BoardController.renameColumn);
// Acess : Private
// PATCH : update Column Wip
router.patch('/columns/:columnId/wip-limit', user_mware_1.protectUser, (0, rbac_1.requireProjectRole)('ADMIN'), BoardController.updateColumnWip);
// Acess : Private
// PATCH : reorder boards column
router.patch('/:boardId/columns/reorder', user_mware_1.protectUser, (0, rbac_1.requireProjectRole)('ADMIN'), BoardController.reorderBoardColumns);
// Acess : Private
// DELETE : delete column
router.delete('/columns/:columnId', user_mware_1.protectUser, (0, rbac_1.requireProjectRole)('ADMIN'), BoardController.deleteColumn);
exports.default = router;
