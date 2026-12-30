import assert from 'node:assert/strict';
import { test } from 'node:test';
import { keyOf } from '../src/index.js';

test('more Turkish filler words are ignored', () => {
  assert.equal(keyOf('abi testleri çalıştır'), keyOf('testleri çalıştır'));
  assert.equal(keyOf('abla testleri çalıştır'), keyOf('testleri çalıştır'));
  assert.equal(keyOf('acaba testleri çalıştır'), keyOf('testleri çalıştır'));
  assert.equal(keyOf('ya testleri çalıştır'), keyOf('testleri çalıştır'));
});

test('the new Turkish filler words do not merge different requests', () => {
  assert.notEqual(keyOf('abi testleri çalıştır'), keyOf('abi testleri sil'));
});
