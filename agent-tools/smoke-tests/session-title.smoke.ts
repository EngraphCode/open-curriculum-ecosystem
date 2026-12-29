import assert from 'node:assert/strict';
import type { SpawnSyncOptionsWithStringEncoding, SpawnSyncReturns } from 'node:child_process';
import {
  closeSync,
  mkdirSync,
  openSync,
  readdirSync,
  readFileSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';

import { deriveIdentity } from '../src/core/agent-identity/index.js';
import {
  inThrowawayProject,
  proveUnquotedPathSplits,
  registeredHookCommand,
  runRegisteredCommand,
} from './registered-hook-command-fixture.js';
import { runCases } from './secrets-hook-fixture.js';

/**
 * Production-shaped smoke for the session-title hook: the command that
 * `.claude/settings.json` registers for it, run as the harness runs it, through
 * the hook-error wrapper and with a prompt on stdin, in a throwaway project
 * (`registered-hook-command-fixture.ts`).
 *
 * It shows what only the real programs can: a prompt gets its title; a failure
 * that the hook catches ends with exit 0 and is logged once, in fixed words; a
 * checkout where the hook is not built ends with exit 1, which stops no prompt,
 * and is logged by the wrapper; and the message that was sent reaches neither
 * stdout, stderr nor any file of the project.
 *
 * A file written outside the throwaway project is not seen.
 */

/** The built program, which picks its command among those of the event. */
const PROGRAM = 'claude-session-title-hook.js';
/** Short enough for the JSON parser to quote it whole in its error. */
const MESSAGE = 'made-up-7f3a9c';
const SESSION_ID = 'c32a7d1d-a40b-4864-b4cd-bc4332a3e362';
const LOG = join('.claude', 'logs', 'hook-errors.log');
const PAYLOAD = JSON.stringify({
  session_id: SESSION_ID,
  hook_event_name: 'UserPromptSubmit',
  agent_type: 'coordinator',
  prompt: MESSAGE,
});

const command = registeredHookCommand('UserPromptSubmit', undefined, PROGRAM);

/** Every file under a folder of the project, with its text. A link is not followed, and is no file. */
function filesUnder(project: string, folder = ''): [path: string, text: string][] {
  return readdirSync(join(project, folder), { withFileTypes: true }).flatMap((entry) => {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) {
      return filesUnder(project, path);
    }
    return entry.isFile() ? [[path, readFileSync(join(project, path), 'utf8')]] : [];
  });
}

/** Send one prompt, and prove that the message went nowhere. */
function send(
  project: string,
  input: string,
  stdio: SpawnSyncOptionsWithStringEncoding['stdio'] = 'pipe',
): { readonly result: SpawnSyncReturns<string>; readonly files: Record<string, string> } {
  const result = runRegisteredCommand(command, project, { input, stdio });
  const files = Object.fromEntries(filesUnder(project));
  const left = JSON.stringify([result.stdout, result.stderr, files]);
  assert.ok(!left.includes(MESSAGE), 'the message was printed or kept');
  return { result, files };
}

/** One failure's line: its time, then fixed words and nothing else. */
function oneLine(failure: string): RegExp {
  return new RegExp(
    String.raw`^\[\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z\] session-title: ${failure}\n$`,
    'u',
  );
}

/** A failure that the hook catches: exit 0, no title, and the log alone changed, by one line. */
function assertCaught({ result, files }: ReturnType<typeof send>, failure: string): void {
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, '');
  const { [LOG]: log = '', ...others } = files;
  assert.deepEqual(others, {});
  assert.match(log, oneLine(failure));
}

async function proveTitle(): Promise<void> {
  await inThrowawayProject((project) => {
    const { result, files } = send(project, PAYLOAD);
    const hookSpecificOutput = {
      hookEventName: 'UserPromptSubmit',
      sessionTitle: `${deriveIdentity(SESSION_ID).displayName} (c32a7d) - Coordinator`,
    };
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stderr, '');
    assert.equal(result.stdout, `${JSON.stringify({ hookSpecificOutput })}\n`);
    // The wrapper makes the log on every run; empty, it shows that nothing failed.
    assert.deepEqual(files, { [LOG]: '' });
  });
}

async function proveUnusableInput(): Promise<void> {
  await inThrowawayProject((project) => {
    const sent = send(project, MESSAGE);
    assert.equal(sent.result.stdout, '');
    assertCaught(sent, 'input not usable');
  });
}

/** Stdout is a descriptor that can only be read, so the title cannot be written. */
async function proveUnwritableStdout(): Promise<void> {
  await inThrowawayProject((project) => {
    const readOnly = openSync('/dev/null', 'r');
    try {
      const sent = send(project, PAYLOAD, ['pipe', readOnly, 'pipe']);
      assertCaught(sent, 'title not set');
    } finally {
      closeSync(readOnly);
    }
  });
}

/** The log is a folder, so the line goes to stderr. */
async function proveUnwritableLog(): Promise<void> {
  await inThrowawayProject((project) => {
    mkdirSync(join(project, LOG), { recursive: true });
    const { result, files } = send(project, MESSAGE);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout, '');
    assert.match(result.stderr, oneLine('input not usable'));
    assert.deepEqual(files, {});
  });
}

/** The project has an `agent-tools` with no build in it. */
async function proveUnbuiltCheckout(): Promise<void> {
  await inThrowawayProject((project) => {
    unlinkSync(join(project, 'agent-tools'));
    mkdirSync(join(project, 'agent-tools'));
    writeFileSync(join(project, 'agent-tools', 'package.json'), '{"type":"module"}');
    const before = Object.fromEntries(filesUnder(project));
    const { result, files } = send(project, PAYLOAD);
    assert.equal(result.status, 1, result.stderr);
    assert.equal(result.stdout, '');
    assert.match(result.stderr, /Cannot find module/u);
    const { [LOG]: log = '', ...others } = files;
    assert.deepEqual(others, before);
    assert.equal(log.match(/\] hook-error$/gmu)?.length, 1, log);
    assert.match(log, /^ {2}exit: {4}1$/mu);
    assert.ok(log.includes(PROGRAM), log);
  });
}

await runCases('session-title', [
  ['a prompt gets its title', proveTitle],
  ['input that is not JSON', proveUnusableInput],
  ['stdout that cannot be written', proveUnwritableStdout],
  ['a log that cannot be written', proveUnwritableLog],
  ['a checkout that is not built', proveUnbuiltCheckout],
  ['quotes removed: the path splits', () => proveUnquotedPathSplits(command)],
]);
