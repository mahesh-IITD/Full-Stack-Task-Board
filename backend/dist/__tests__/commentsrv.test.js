"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_test_1 = __importDefault(require("node:test"));
const strict_1 = __importDefault(require("node:assert/strict"));
const commentsrv_1 = require("../services/commentsrv");
(0, node_test_1.default)('sanitizeRichText removes script/style tags and javascript handlers', () => {
    const input = '<script>alert(1)</script><b onclick="alert(2)">Hello</b><a href="javascript:alert(3)">x</a>';
    const sanitized = (0, commentsrv_1.sanitizeRichText)(input);
    strict_1.default.equal(sanitized.includes('<script>'), false);
    strict_1.default.equal(sanitized.includes('onclick='), false);
    strict_1.default.equal(sanitized.toLowerCase().includes('javascript:'), false);
});
(0, node_test_1.default)('htmlToPlainText removes html tags and normalizes spaces', () => {
    const input = '<p>Hello <strong>Task</strong> Board</p>';
    strict_1.default.equal((0, commentsrv_1.htmlToPlainText)(input), 'Hello Task Board');
});
(0, node_test_1.default)('extractMentions returns unique usernames only', () => {
    const mentions = (0, commentsrv_1.extractMentions)('Hello @ajay please check with @mahesh and @ajay');
    strict_1.default.deepEqual(mentions.sort(), ['ajay', 'mahesh']);
});
