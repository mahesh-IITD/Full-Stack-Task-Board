import test from 'node:test';
import assert from 'node:assert/strict';
import { isValidStatusTransition, toStatusFromColumnName } from '../services/tasksrv';

test('toStatusFromColumnName maps default board labels correctly', () => {
  assert.equal(toStatusFromColumnName('To Do'), 'TODO');
  assert.equal(toStatusFromColumnName('In Progress'), 'IN_PROGRESS');
  assert.equal(toStatusFromColumnName('Review'), 'REVIEW');
  assert.equal(toStatusFromColumnName('Done'), 'DONE');
});

test('toStatusFromColumnName falls back to TODO for unknown labels', () => {
  assert.equal(toStatusFromColumnName('Backlog'), 'TODO');
  assert.equal(toStatusFromColumnName(''), 'TODO');
});

test('valid workflow transitions are accepted', () => {
  assert.equal(isValidStatusTransition('TODO', 'IN_PROGRESS'), true);
  assert.equal(isValidStatusTransition('IN_PROGRESS', 'REVIEW'), true);
  assert.equal(isValidStatusTransition('IN_PROGRESS', 'DONE'), true);
  assert.equal(isValidStatusTransition('REVIEW', 'DONE'), true);
  assert.equal(isValidStatusTransition('DONE', 'REVIEW'), true);
});

test('invalid workflow transitions are rejected', () => {
  assert.equal(isValidStatusTransition('TODO', 'DONE'), false);
  assert.equal(isValidStatusTransition('TODO', 'REVIEW'), false);
  assert.equal(isValidStatusTransition('REVIEW', 'TODO'), false);
  assert.equal(isValidStatusTransition('DONE', 'IN_PROGRESS'), false);
});
