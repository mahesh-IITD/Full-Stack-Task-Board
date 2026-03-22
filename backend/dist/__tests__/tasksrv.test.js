"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_test_1 = __importDefault(require("node:test"));
const strict_1 = __importDefault(require("node:assert/strict"));
const tasksrv_1 = require("../services/tasksrv");
(0, node_test_1.default)('toStatusFromColumnName maps default board labels correctly', () => {
    strict_1.default.equal((0, tasksrv_1.toStatusFromColumnName)('To Do'), 'TODO');
    strict_1.default.equal((0, tasksrv_1.toStatusFromColumnName)('In Progress'), 'IN_PROGRESS');
    strict_1.default.equal((0, tasksrv_1.toStatusFromColumnName)('Review'), 'REVIEW');
    strict_1.default.equal((0, tasksrv_1.toStatusFromColumnName)('Done'), 'DONE');
});
(0, node_test_1.default)('toStatusFromColumnName falls back to TODO for unknown labels', () => {
    strict_1.default.equal((0, tasksrv_1.toStatusFromColumnName)('Backlog'), 'TODO');
    strict_1.default.equal((0, tasksrv_1.toStatusFromColumnName)(''), 'TODO');
});
(0, node_test_1.default)('valid workflow transitions are accepted', () => {
    strict_1.default.equal((0, tasksrv_1.isValidStatusTransition)('TODO', 'IN_PROGRESS'), true);
    strict_1.default.equal((0, tasksrv_1.isValidStatusTransition)('IN_PROGRESS', 'REVIEW'), true);
    strict_1.default.equal((0, tasksrv_1.isValidStatusTransition)('IN_PROGRESS', 'DONE'), true);
    strict_1.default.equal((0, tasksrv_1.isValidStatusTransition)('REVIEW', 'DONE'), true);
    strict_1.default.equal((0, tasksrv_1.isValidStatusTransition)('DONE', 'REVIEW'), true);
});
(0, node_test_1.default)('invalid workflow transitions are rejected', () => {
    strict_1.default.equal((0, tasksrv_1.isValidStatusTransition)('TODO', 'DONE'), false);
    strict_1.default.equal((0, tasksrv_1.isValidStatusTransition)('TODO', 'REVIEW'), false);
    strict_1.default.equal((0, tasksrv_1.isValidStatusTransition)('REVIEW', 'TODO'), false);
    strict_1.default.equal((0, tasksrv_1.isValidStatusTransition)('DONE', 'IN_PROGRESS'), false);
});
