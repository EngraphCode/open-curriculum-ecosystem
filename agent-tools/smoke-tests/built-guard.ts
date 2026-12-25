import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { outputOf } from './child-output';

const smokeDir = fileURLToPath(new URL('.', import.meta.url));
/** The top of this checkout. */
export const repoRoot = resolve(smokeDir, '..', '..');
const artefactPath = resolve(repoRoot, 'agent-tools/dist/src/hook-policy/pre-tool-use-dispatch.js');

/** The variables that a git hook sets for its children, left out of the guard's environment. */
const NO_GIT_PLACE = {
  GIT_DIR: undefined,
  GIT_WORK_TREE: undefined,
  GIT_INDEX_FILE: undefined,
  GIT_PREFIX: undefined,
};

/** Ask the built guard of a checkout about one payload; it must end cleanly in time. */
export function ask(
  payload: string,
  root = repoRoot,
): Promise<{ readonly stdout: string; readonly stderr: string }> {
  const child = spawn(process.execPath, [artefactPath], {
    cwd: root,
    // The policy judged is that checkout's, whatever session runs the smoke.
    // Its git is told of no repository but the one it is asked about, and husky is not switched off.
    env: { ...process.env, ...NO_GIT_PLACE, HUSKY: '', CLAUDE_PROJECT_DIR: root },
    stdio: ['pipe', 'pipe', 'pipe'],
  });
  const output = outputOf(child, {
    smoke: 'pre-tool-use-dispatch',
    subject: 'the built artefact',
    fail,
  });
  child.stdin.write(`${payload}\n`);
  child.stdin.end();
  return output;
}

/** End the smoke run as failed. */
export function fail(message: string): never {
  process.stderr.write(`${message}\n`);
  process.exit(1);
}
