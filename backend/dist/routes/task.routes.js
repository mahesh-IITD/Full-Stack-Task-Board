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
const TaskController = __importStar(require("../controllers/task.controller"));
const user_mware_1 = require("../middlewares/user-mware");
const rbac_1 = require("../middlewares/rbac");
const router = express_1.default.Router();
// Acess : Public
// GET : Get List of all tasks on board
router.get('/board/:boardId', user_mware_1.protectUser, (0, rbac_1.requireProjectRole)('VIEWER'), TaskController.listTasks);
// Acess : Public
// GET : Get just one user by ID
router.get('/:id', user_mware_1.protectUser, (0, rbac_1.requireProjectRole)('VIEWER'), TaskController.getTask);
// Acess : Public
// POST : Create a new task
router.post('/', user_mware_1.protectUser, (0, rbac_1.requireProjectRole)('MEMBER'), TaskController.createTask);
// Acess : Private
// PUT : update task
router.put('/:id', user_mware_1.protectUser, (0, rbac_1.requireProjectRole)('MEMBER'), TaskController.updateTask);
// Acess : Private
// DELETE : delete an user
// Params query : id
router.delete('/:id', user_mware_1.protectUser, (0, rbac_1.requireProjectRole)('MEMBER'), TaskController.deleteTask);
exports.default = router;
