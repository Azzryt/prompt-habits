import assert from 'node:assert/strict';
import { appendFile, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { loadHistory } from '../src/index.js';
import { createHistoryLoader } from '../src/history.js';

const entry = (timestamp, ...lines) => `\n# ${timestamp}\n${lines.map((line) => `+${line}`).join('\n')}\n`;

test('reads single-line and multi-line prompts from the project aider history', async (t) => {
  const home = await mkdtemp(join(tmpdir(), 'prompt-habits-aider-home-'));
  const repo = await mkdtemp(join(tmpdir(), 'prompt-habits-aider-'));
  t.after(() => rm(home, { recursive: true }));
  t.after(() => rm(repo, { recursive: true }));
  await mkdir(join(repo, '.git'));
  const nested = join(repo, 'src', 'deep');
  await mkdir(nested, { recursive: true });
  await writeFile(join(repo, '.aider.input.history'), [
    entry('2026-12-30 10:00:00.123456', 'review the tests'),
    entry('2026-12-29 09:30:00.000000', 'write the changelog', '', 'with care'),
    entry('2026-12-28 08:00:00.000000', '/clear'),
    entry('2026-12-27 08:00:00.000000', 'deploy with token=abc123secret'),
    entry('2026-12-26 08:00:00.000000', '   '),
  ].join(''));

  const entries = await loadHistory({ home, project: nested });

  assert.deepEqual(entries.map((entry) => entry.text), [
    'review the tests',
    'write the changelog\n\nwith care',
  ]);
  assert.equal(entries[0].project, repo);
  // Aider writes local time without a zone, like prompt_toolkit's FileHistory.
  assert.equal(entries[0].time, new Date(2026, 11, 30, 10, 0, 0, 123).getTime());
  assert.equal(entries[1].time, new Date(2026, 11, 29, 9, 30, 0, 0).getTime());
});

test('ignores an aider history outside a Git project and a missing one gives no warning', async (t) => {
  const home = await mkdtemp(join(tmpdir(), 'prompt-habits-aider-none-'));
  const folder = await mkdtemp(join(tmpdir(), 'prompt-habits-aider-plain-'));
  const repo = await mkdtemp(join(tmpdir(), 'prompt-habits-aider-empty-'));
  t.after(() => rm(home, { recursive: true }));
  t.after(() => rm(folder, { recursive: true }));
  t.after(() => rm(repo, { recursive: true }));
  await mkdir(join(repo, '.git'));
  await writeFile(join(folder, '.aider.input.history'), entry('2026-12-30 10:00:00', 'not in a repo'));
  const warn = t.mock.method(console, 'error', () => {});

  assert.deepEqual(await loadHistory({ home, project: folder }), []);
  assert.deepEqual(await loadHistory({ home, project: repo }), []);
  assert.deepEqual(await loadHistory({ home }), []);
  assert.equal(warn.mock.callCount(), 0);
});

test('aider history refreshes when the file changes without restarting MCP', async (t) => {
  const home = await mkdtemp(join(tmpdir(), 'prompt-habits-aider-cache-home-'));
  const repo = await mkdtemp(join(tmpdir(), 'prompt-habits-aider-cache-'));
  t.after(() => rm(home, { recursive: true }));
  t.after(() => rm(repo, { recursive: true }));
  await mkdir(join(repo, '.git'));
  const file = join(repo, '.aider.input.history');
  await writeFile(file, entry('2026-12-30 10:00:00', 'review the tests'));
  const load = createHistoryLoader({ home, project: repo });

  const first = await load();
  const second = await load();
  assert.deepEqual(second.map((entry) => entry.text), ['review the tests']);
  assert.equal(second[0], first[0]);

  await appendFile(file, entry('2026-12-30 10:05:00', 'check formatting'));
  const updated = await load();
  assert.deepEqual(updated.map((entry) => entry.text), ['review the tests', 'check formatting']);
});
