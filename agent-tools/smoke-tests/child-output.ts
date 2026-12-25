import type { ChildProcessByStdio } from 'node:child_process';
import type { Readable, Writable } from 'node:stream';

/** What a smoke test calls to end its run as failed. */
type Fail = (message: string) => never;

/**
 * All that a child process writes until it ends. The run fails where the child cannot start, does
 * not end in ten seconds, or ends with an exit code other than 0. `smoke` and `subject` name the
 * test and what it started, for the message.
 */
export function outputOf(
  child: ChildProcessByStdio<Writable | null, Readable, Readable>,
  {
    smoke,
    subject,
    fail,
  }: { readonly smoke: string; readonly subject: string; readonly fail: Fail },
): Promise<{ readonly stdout: string; readonly stderr: string }> {
  return new Promise((answer) => {
    let stdout = '';
    let stderr = '';

    const timeout = setTimeout(() => {
      child.kill('SIGTERM');
      fail(`${smoke} smoke timed out before ${subject} finished`);
    }, 10_000);

    child.stdout.setEncoding('utf8');
    child.stdout.on('data', (chunk: string) => {
      stdout += chunk;
    });

    child.stderr.setEncoding('utf8');
    child.stderr.on('data', (chunk: string) => {
      stderr += chunk;
    });

    child.on('error', (error) => {
      clearTimeout(timeout);
      fail(`${smoke} smoke could not start ${subject}: ${error.message}`);
    });

    child.on('close', (code) => {
      clearTimeout(timeout);
      if (code !== 0) {
        fail(`${smoke} smoke exited ${code ?? 'without a code'}\n${stderr}`);
      }
      answer({ stdout, stderr });
    });
  });
}
