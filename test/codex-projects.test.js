import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { loadHistory } from '../src/index.js';

test('codex prompts get the project of their session', async (t) => {
  const home = await mkdtemp(join(tmpdir(), 'prompt-habits-codex-'));
  t.after(() => rm(home, { recursive: true, force: true }));
  const day = join(home, '.codex', 'sessions', '2026', '12', '30');
  await mkdir(day, { recursive: true });
  const session = '0193a5b2-1111-7000-8000-aaaaaaaaaaaa';
  const meta = { timestamp: '2026-12-30T09:00:00.000Z', type: 'session_meta', payload: { id: session, cwd: '/work/app', originator: 'codex_cli_rs' } };
  // A very long second line: only the start of the session file is needed.
  await writeFile(
    join(day, `rollout-2026-12-30T09-00-00-${session}.jsonl`),
    `${JSON.stringify(meta)}\n${'x'.repeat(200_000)}\n`,
  );
  await writeFile(join(home, '.codex', 'history.jsonl'), [
    JSON.stringify({ session_id: session, ts: 1000, text: 'run the tests' }),
    JSON.stringify({ session_id: 'missing-session', ts: 2000, text: 'check formatting' }),
  ].join('\n'));

  const entries = await loadHistory({ home });

  assert.deepEqual(entries.map((entry) => [entry.text, entry.project]), [
    ['run the tests', '/work/app'],
    ['check formatting', undefined],
  ]);
});

test('a codex session file that cannot be read leaves the prompt without a project', async (t) => {
  const home = await mkdtemp(join(tmpdir(), 'prompt-habits-codex-'));
  t.after(() => rm(home, { recursive: true, force: true }));
  const day = join(home, '.codex', 'sessions', '2026', '12', '30');
  await mkdir(join(day, `rollout-2026-12-30T09-00-00-bad-session.jsonl`), { recursive: true });
  await writeFile(join(home, '.codex', 'history.jsonl'), JSON.stringify({ session_id: 'bad-session', ts: 1000, text: 'run the tests' }));

  const entries = await loadHistory({ home });

  assert.deepEqual(entries.map((entry) => [entry.text, entry.project]), [['run the tests', undefined]]);
});
