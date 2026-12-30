import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseHistory } from '../src/index.js';

const isKept = (text) => parseHistory(JSON.stringify({ text, time: 1 }), (line) => line).length === 1;

// Made-up values, joined at runtime so that secret scanners don't mistake them for real keys.
const fake = (prefix) => prefix + 'abcdefghij'.repeat(2);

test('skips SendGrid, Stripe, Google OAuth and Slack webhook credentials', () => {
  for (const text of [
    `send with ${fake('SG.')}.${'klmnopqrst'.repeat(3)}`,
    `stripe listen --secret ${fake('whsec_')}`,
    `oauth client ${fake('GOCSPX-')}`,
    `post to ${'https://hooks.slack.com'}/services/${'T00000000'}/${'B00000000'}/${'X'.repeat(24)}`,
  ]) {
    assert.ok(!isKept(text), text);
  }
});

test('keeps prompts that only look a little like these credentials', () => {
  for (const text of [
    'explain SG. rules for email',
    'read the stripe webhook docs',
    'use GOCSPX header name',
    `open ${'https://hooks.slack.com'}/services/help`,
  ]) {
    assert.ok(isKept(text), text);
  }
});
