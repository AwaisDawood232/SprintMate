import test from 'node:test';
import assert from 'node:assert/strict';
import { parseQuery } from '../src/services/queryParser.js';

test('parses a single condition', () => {
  const { groups } = parseQuery('status = done');
  assert.deepEqual(groups[0][0], { field: 'status', op: 'eq', values: ['done'] });
});

test('AND stays in one group and OR starts a new group', () => {
  const { groups } = parseQuery('type = bug AND priority = high OR assignee = me');
  assert.equal(groups.length, 2);
  assert.equal(groups[0].length, 2);
});

test('parses IN lists and quoted text', () => {
  const { groups } = parseQuery('type IN (bug, task) AND text ~ "login page"');
  assert.deepEqual(groups[0][0].values, ['bug', 'task']);
  assert.equal(groups[0][1].values[0], 'login page');
});

test('parses IS EMPTY and ORDER BY', () => {
  const { groups, order } = parseQuery('assignee IS EMPTY ORDER BY created DESC');
  assert.equal(groups[0][0].op, 'empty');
  assert.deepEqual(order, { field: 'created', dir: 'desc' });
});

test('rejects incomplete and unknown syntax with a readable error', () => {
  assert.throws(() => parseQuery('status ='), /Expected a value/);
  assert.throws(() => parseQuery('status = done banana'), /Unexpected/);
});

