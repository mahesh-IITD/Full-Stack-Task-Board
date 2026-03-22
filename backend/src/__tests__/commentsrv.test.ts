import test from 'node:test';
import assert from 'node:assert/strict';
import { extractMentions, htmlToPlainText, sanitizeRichText } from '../services/commentsrv';

test('sanitizeRichText removes script/style tags and javascript handlers', () => {
  const input = '<script>alert(1)</script><b onclick="alert(2)">Hello</b><a href="javascript:alert(3)">x</a>';
  const sanitized = sanitizeRichText(input);

  assert.equal(sanitized.includes('<script>'), false);
  assert.equal(sanitized.includes('onclick='), false);
  assert.equal(sanitized.toLowerCase().includes('javascript:'), false);
});

test('htmlToPlainText removes html tags and normalizes spaces', () => {
  const input = '<p>Hello <strong>Task</strong> Board</p>';
  assert.equal(htmlToPlainText(input), 'Hello Task Board');
});

test('extractMentions returns unique usernames only', () => {
  const mentions = extractMentions('Hello @ajay please check with @mahesh and @ajay');
  assert.deepEqual(mentions.sort(), ['ajay', 'mahesh']);
});
