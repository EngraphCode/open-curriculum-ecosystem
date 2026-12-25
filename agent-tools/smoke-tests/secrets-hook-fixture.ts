/**
 * Shared fixtures for the smokes that run the two secrets-scan hooks
 * `.claude/settings.json` registers: the stand-in `sonar`, the harness-shaped
 * payloads, what every wrapped run must show, and the run of a smoke's cases.
 */
import assert from 'node:assert/strict';
import type { SpawnSyncReturns } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/** The wrapper's failure log, under the project directory. */
const HOOK_ERROR_LOG = '.claude/logs/hook-errors.log';

/**
 * A stub `sonar` for the scratch `bin/`, exiting with the given scan result.
 *
 * @param exitCode - The code the stub exits with.
 * @returns The scratch `bin/` entry.
 */
export function stubSonar(exitCode: number): Record<string, string> {
  return { sonar: `#!/usr/bin/env bash\nexit ${exitCode}\n` };
}

/**
 * The fields every harness payload carries.
 *
 * @param project - The throwaway project, as `cwd`.
 * @param sessionId - The session the payload names.
 * @returns The shared payload fields.
 */
function commonPayloadFields(project: string, sessionId: string): Record<string, string> {
  return {
    session_id: sessionId,
    transcript_path: join(project, 'transcript.jsonl'),
    cwd: project,
    permission_mode: 'default',
  };
}

/**
 * A decision as a secrets script's `echo` writes it.
 *
 * @param decision - The decision, in the shape the script writes.
 * @returns Its JSON and a newline.
 */
export function decisionLine<Decision>(decision: Decision): string {
  return `${JSON.stringify(decision)}\n`;
}

/** The exit code both secrets scripts read as a secret found. */
export const SECRET_FOUND = 51;

/** The deny line `pretool-secrets.sh` prints when the scan finds a secret. */
export const READ_DENY_LINE = decisionLine({
  hookSpecificOutput: {
    hookEventName: 'PreToolUse',
    permissionDecision: 'deny',
    permissionDecisionReason: 'Sonar detected secrets in the file this Read names',
  },
});

/** The block line `prompt-secrets.sh` prints when the scan finds a secret. */
export const PROMPT_BLOCK_LINE = decisionLine({
  decision: 'block',
  reason: 'Sonar detected secrets in prompt',
});

/**
 * A `Read` payload, as the harness sends it on `PreToolUse`.
 *
 * @param project - The throwaway project, as `cwd`.
 * @param filePath - The file the `Read` names.
 * @param sessionId - The session the payload names.
 * @returns The payload text.
 */
export function readPayload(project: string, filePath: string, sessionId: string): string {
  return JSON.stringify({
    ...commonPayloadFields(project, sessionId),
    hook_event_name: 'PreToolUse',
    tool_name: 'Read',
    tool_input: { file_path: filePath },
    tool_use_id: 'secrets-hook-smoke-read',
  });
}

/**
 * A prompt payload, as the harness sends it on `UserPromptSubmit`.
 *
 * @param project - The throwaway project, as `cwd`.
 * @param sessionId - The session the payload names.
 * @param prompt - The prompt's text.
 * @returns The payload text.
 */
export function promptPayload(
  project: string,
  sessionId: string,
  prompt = 'summarise the notes',
): string {
  return JSON.stringify({
    ...commonPayloadFields(project, sessionId),
    hook_event_name: 'UserPromptSubmit',
    prompt,
  });
}

/**
 * Read the wrapper's failure log.
 *
 * @param project - The throwaway project the run used.
 * @returns The log's text; the smoke fails when there is no log.
 */
function readWrapperLog(project: string): string {
  try {
    return readFileSync(join(project, HOOK_ERROR_LOG), 'utf8');
  } catch (error) {
    return assert.fail(
      `no ${HOOK_ERROR_LOG}; the command did not run the wrapper (${String(error)})`,
    );
  }
}

/**
 * Assert what every run of a wrapped secrets-scan entry must show.
 *
 * @param result - The finished run.
 * @param project - The throwaway project the run used.
 * @param expectedStdout - The decision line the script owes, or `''` for none.
 */
export function assertWrappedRun(
  result: SpawnSyncReturns<string>,
  project: string,
  expectedStdout: string,
): void {
  assert.equal(result.error, undefined, `the run failed: ${String(result.error)}`);
  assert.equal(
    result.status,
    0,
    `exit ${String(result.status)} (${String(result.signal)}): ${result.stderr}`,
  );
  assert.equal(result.stderr, '', 'expected nothing on stderr');
  assert.equal(result.stdout, expectedStdout, 'unexpected decision on stdout');
  const log = readWrapperLog(project);
  assert.equal(log, '', `the wrapper logged a failure:\n${log}`);
}

/** One case of a smoke: its label and its run. */
export type SmokeCase = readonly [label: string, prove: () => Promise<void>];

/**
 * Run every case, so a red run reports them all, and print the summary. A
 * failed case sets the process's exit code to 1.
 *
 * @param smoke - The smoke's name, as its summary gives it.
 * @param cases - The smoke's cases, run in order.
 */
export async function runCases(smoke: string, cases: readonly SmokeCase[]): Promise<void> {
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
    process.stderr.write(`${smoke} smoke: ${summary}\n${failures.join('\n')}\n`);
    process.exitCode = 1;
  } else {
    process.stdout.write(`${smoke} smoke: ${cases.length}/${cases.length} cases passed\n`);
  }
}
