/**
 * Shows a person how their real env files differ from the tracked examples beside them, by name.
 *
 * @remarks
 * Run by a person, in their own terminal: `pnpm agent-tools:compare-env-examples`. The example is
 * the model; the output says what the real file lacks, holds in another order or under another
 * section, or has that the example does not name. `--comments` adds the comments that differ.
 *
 * It shows no value: each is dropped as its line is read. A name or a word of a comment that comes
 * from a real file is shown only when a tracked file already holds it. With `--comments` that can
 * miss a secret made only of published words, such as a passphrase of ordinary words, a person's
 * name or a short number, so the person reads those lines before passing them on. The output also
 * says which known names the real file holds. Comments that follow a value on its line are dropped
 * with the value.
 *
 * It writes no file, and refuses before it reads anything when Claude Code started it or when it
 * has no terminal, so that no agent's context receives its output.
 */
import { mayRun } from './may-run.js';
import { reportEnvExamples } from './report-env-examples.js';

const caller = {
  insideClaudeCode: process.env.CLAUDECODE !== undefined,
  atTerminal: process.stdin.isTTY && process.stdout.isTTY,
};

if (mayRun(caller)) {
  process.stdout.write(
    `${reportEnvExamples(process.cwd(), process.argv.includes('--comments')).join('\n')}\n`,
  );
} else {
  process.stderr.write(
    'Not run. This command reads real env files, so a person runs it in their own terminal.\n',
  );
  process.exitCode = 1;
}
