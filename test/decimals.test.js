import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fillTemplate, toTemplate, variablesOf } from '../src/index.js';

test('decimals and comma-grouped thousands take one number argument', () => {
  assert.equal(toTemplate('raise the price by 1.5'), 'raise the price by {number}');
  assert.equal(toTemplate('raise the limit to 10,000'), 'raise the limit to {number}');
  assert.equal(toTemplate('set 1,000,000.25 and 0.5'), 'set {number} and {number2}');
  assert.deepEqual(variablesOf('set {number} and {number2}'), ['number', 'number2']);
  assert.equal(fillTemplate('raise the price by {number}', { number: '2.75' }), 'raise the price by 2.75');
});

test('sentences and lists keep separate numbers', () => {
  assert.equal(toTemplate('fix issue 12.'), 'fix issue {number}.');
  assert.equal(toTemplate('compare 1, 2'), 'compare {number}, {number2}');
  assert.equal(toTemplate('review PR 12'), 'review PR {number}');
  assert.equal(toTemplate('bump to 1.2.3'), 'bump to {version}');
});
