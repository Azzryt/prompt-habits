import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fillTemplate, toTemplate, variablesOf } from '../src/index.js';

test('clock times take one time argument', () => {
  assert.equal(toTemplate('schedule it at 14:30'), 'schedule it at {time}');
  assert.equal(toTemplate('move it from 9:00 to 14:30'), 'move it from {time} to {time2}');
  assert.deepEqual(variablesOf('move it from {time} to {time2}'), ['time', 'time2']);
  assert.equal(fillTemplate('schedule it at {time}', { time: '09:05' }), 'schedule it at 09:05');
});

test('other colon notation and invalid times stay as they are', () => {
  assert.equal(toTemplate('fix file.js:12'), 'fix {path}:{number}');
  assert.equal(toTemplate('see 25:00 and 12:60'), 'see {number}:{number2} and {number3}:{number4}');
  assert.equal(toTemplate('use 12:30:45'), 'use {number}:{number2}:{number3}');
});
