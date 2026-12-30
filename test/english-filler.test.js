import assert from 'node:assert/strict';
import { test } from 'node:test';
import { keyOf } from '../src/index.js';

test('more English filler words are ignored', () => {
  assert.equal(keyOf('kindly run the tests'), keyOf('run the tests'));
  assert.equal(keyOf('would you run the tests'), keyOf('run the tests'));
  assert.equal(keyOf('run the tests thanks'), keyOf('run the tests'));
});

test('the new English filler words do not merge different requests', () => {
  assert.notEqual(keyOf('kindly run the tests'), keyOf('kindly review the tests'));
});
