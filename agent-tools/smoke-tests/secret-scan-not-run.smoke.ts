import assert from 'node:assert/strict';
import { readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import {
  inThrowawayProject,
  registeredHookCommand,
  runRegisteredCommand,
} from './registered-hook-command-fixture.js';
import {
  assertWrappedRun,
  decisionLine,
  promptPayload,
  readPayload,
  stubSonar,
} from './secrets-hook-fixture.js';

/**
 * Production-shaped smoke for what the two secrets-scan hooks say when they
 * could not scan: a warning that the person sees (`systemMessage`) and the
 * agent reads (`additionalContext`), with no decision, so the read or the
 * prompt goes on.
 *
 * Each case runs the commands `.claude/settings.json` registers, in a
 * throwaway project, with a stand-in `sonar` that ends with a given code, or
 * with none on `PATH`. A clean scan's silence and a found secret's refusal
 * are `hook-wrapper-quoting.smoke.ts`'s.
 *
 * Not proven here: the real scanner, and how the harness shows a warning.
 */

type HookEvent = 'PreToolUse' | 'UserPromptSubmit';

/** One hook run in a project, asserted to print exactly the given line. */
type ExpectRun = (event: HookEvent, expectedStdout: string, sessionId?: string) => void;

/** The line a hook owes when it could not scan. */
function warningLine(event: HookEvent, message: string): string {
  return decisionLine({
    systemMessage: message,
    hookSpecificOutput: { hookEventName: event, additionalContext: message },
  });
}

/** The warning for a machine with no `sonar`. */
function missingLine(event: HookEvent): string {
  return warningLine(
    event,
    'Secret scan is off: sonar is not on PATH, so files and prompts in this session are not scanned for secrets. Look for secrets yourself. To mend it, install sonarqube-cli or put sonar on PATH.',
  );
}

/** The warning for a scan that ended with neither "clean" nor "secret found". */
function failedLine(event: HookEvent, subject: string, exitCode: number): string {
  return warningLine(
    event,
    `Secret scan failed (sonar exit code ${exitCode}): this ${subject} was not scanned for secrets. Look for secrets yourself. To see the cause, run: sonar analyze secrets README.md`,
  );
}

/**
 * Give the case a project and a way to run either hook in it.
 *
 * @param sonar - The stand-in `sonar`, or no entry for a machine without one.
 * @param prove - The case; `project` is the throwaway project.
 */
async function withHooks(
  sonar: Record<string, string>,
  prove: (expectRun: ExpectRun, project: string) => void,
): Promise<void> {
  await inThrowawayProject((project) => {
    const filePath = join(project, 'notes.txt');
    writeFileSync(filePath, 'notes\n');
    const expectRun: ExpectRun = (event, expectedStdout, sessionId = 'session-one') => {
      const [command, input] =
        event === 'PreToolUse'
          ? [registeredHookCommand(event, 'Read'), readPayload(project, filePath, sessionId)]
          : [registeredHookCommand(event), promptPayload(project, sessionId)];
      const result = runRegisteredCommand(command, project, { input, stdio: 'pipe' });
      assertWrappedRun(result, project, expectedStdout);
    };
    prove(expectRun, project);
  }, sonar);
}

const NO_SONAR = {};

/** Each case's label and run; every case runs, so a red run reports them all. */
const cases: readonly (readonly [string, () => Promise<void>])[] = [
  [
    'a scan that fails warns on every read and every prompt',
    () =>
      withHooks(stubSonar(1), (expectRun) => {
        expectRun('PreToolUse', failedLine('PreToolUse', 'file', 1));
        expectRun('PreToolUse', failedLine('PreToolUse', 'file', 1));
        expectRun('UserPromptSubmit', failedLine('UserPromptSubmit', 'prompt', 1));
        expectRun('UserPromptSubmit', failedLine('UserPromptSubmit', 'prompt', 1));
      }),
  ],
  [
    'a missing scanner warns once a session, whichever hook meets it first',
    () =>
      withHooks(NO_SONAR, (expectRun) => {
        expectRun('PreToolUse', missingLine('PreToolUse'));
        expectRun('PreToolUse', '');
        expectRun('UserPromptSubmit', '');
        expectRun('UserPromptSubmit', missingLine('UserPromptSubmit'), 'session-two');
        expectRun('PreToolUse', '', 'session-two');
      }),
  ],
  [
    'a session id that is not a plain id names no file, and the hook still warns',
    () =>
      withHooks(NO_SONAR, (expectRun, project) => {
        expectRun('PreToolUse', missingLine('PreToolUse'), 'a/../../escaped');
        expectRun('PreToolUse', missingLine('PreToolUse'), 'a/../../escaped');
        expectRun('PreToolUse', missingLine('PreToolUse'), '');
        assert.deepEqual(readdirSync(join(project, '.claude', 'logs')), ['hook-errors.log']);
      }),
  ],
  [
    'a session that cannot be remembered is warned each time',
    () =>
      withHooks(NO_SONAR, (expectRun) => {
        const tooLongForAFileName = 'a'.repeat(300);
        expectRun('PreToolUse', missingLine('PreToolUse'), tooLongForAFileName);
        expectRun('PreToolUse', missingLine('PreToolUse'), tooLongForAFileName);
      }),
  ],
  [
    'a read of a file that does not exist has nothing to scan, and stays silent',
    () =>
      inThrowawayProject((project) => {
        const input = readPayload(project, join(project, 'absent.txt'), 'session-one');
        const command = registeredHookCommand('PreToolUse', 'Read');
        const result = runRegisteredCommand(command, project, { input, stdio: 'pipe' });
        assertWrappedRun(result, project, '');
      }, stubSonar(2)),
  ],
];

const failures: string[] = [];
for (const [label, prove] of cases) {
  try {
    await prove();
  } catch (error) {
    failures.push(`${label}: ${String(error)}`);
  }
}
if (failures.length > 0) {
  const summary = `${failures.length}/${cases.length} cases failed`;
  process.stderr.write(`secret-scan-not-run smoke: ${summary}\n${failures.join('\n')}\n`);
  process.exitCode = 1;
} else {
  const summary = `${cases.length}/${cases.length} cases passed`;
  process.stdout.write(`secret-scan-not-run smoke: ${summary}\n`);
}
