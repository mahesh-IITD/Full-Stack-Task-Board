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
const ProjectController = __importStar(require("../controllers/project.controller"));
const user_mware_1 = require("../middlewares/user-mware");
const rbac_1 = require("../middlewares/rbac");
const router = express_1.default.Router();
// // Acess : Private
// // GET : Get List of projects
router.get('/', user_mware_1.protectUser, ProjectController.listProjects);
// Acess : Private
// POST : Create a new project
router.post('/', user_mware_1.protectUser, rbac_1.requireGlobalAdmin, ProjectController.createProject);
// Acess : Private
// GET : get a project
router.get('/:projectId', user_mware_1.protectUser, (0, rbac_1.requireProjectRole)('VIEWER'), ProjectController.getProject);
// Acess : Private
// PUT : update project
router.put('/:projectId', user_mware_1.protectUser, (0, rbac_1.requireProjectRole)('ADMIN'), ProjectController.updateProject);
// Acess : Private
// PATCH : archieve project
router.patch('/:projectId/archive', user_mware_1.protectUser, (0, rbac_1.requireProjectRole)('ADMIN'), ProjectController.archiveProject);
// Acess : Private
// GET : list project members 
router.get('/:projectId/members', user_mware_1.protectUser, (0, rbac_1.requireProjectRole)('VIEWER'), ProjectController.listMembers);
// Acess : Private
// PUT : add/update project member
router.put('/:projectId/members', user_mware_1.protectUser, (0, rbac_1.requireProjectRole)('ADMIN'), ProjectController.upsertProjectMember);
// Acess : Private
// DELETE : remove project member
router.delete('/:projectId/members/:userId', user_mware_1.protectUser, (0, rbac_1.requireProjectRole)('ADMIN'), ProjectController.removeMember);
exports.default = router;
