/**
 * Runs `failed-requests-program.ts` and gathers all that its process wrote.
 *
 * The child's environment is `NODE_ENV` alone, so no setting of the machine
 * reaches it. Sentry's preload is loaded as `pnpm start` loads it, so Express is
 * instrumented. It talks to no service: it is its own client, over loopback.
 */
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { text } from 'node:stream/consumers';
import { fileURLToPath } from 'node:url';
import type { z } from 'zod';

import { ReportSchema } from './failed-requests.js';

const PROGRAM = fileURLToPath(new URL('failed-requests-program.ts', import.meta.url));
/** Node resolves the two preloads below from here. */
const WORKSPACE = fileURLToPath(new URL('../..', import.meta.url));
const PRELOADS = ['--import', 'tsx', '--import', '@sentry/node/preload'];

/** The answers and Sentry envelopes of the run, and both streams of its process. */
export type FailedRequestsRun = z.infer<typeof ReportSchema> & {
  readonly stdout: string;
  readonly stderr: string;
};

export async function runFailedRequests(): Promise<FailedRequestsRun> {
  const child = spawn(process.execPath, [...PRELOADS, PROGRAM], {
    cwd: WORKSPACE,
    env: { NODE_ENV: 'production' },
    stdio: ['ignore', 'pipe', 'pipe', 'ipc'],
  });
  const { stdout: out, stderr: errors } = child;
  if (out === null || errors === null) {
    throw new Error('The program was started without its output streams');
  }
  const messages: unknown[] = [];
  child.on('message', (message) => messages.push(message));

  const [stdout, stderr] = await Promise.all([text(out), text(errors), once(child, 'close')]);
  const report = ReportSchema.safeParse(messages[0]);
  if (!report.success) {
    throw new Error(`The program sent no report. Its stderr was:\n${stderr}`);
  }
  return { ...report.data, stdout, stderr };
}
