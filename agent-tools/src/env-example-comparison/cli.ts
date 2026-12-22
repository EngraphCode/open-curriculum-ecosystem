/**
 * Shows a person how their real env files differ from the committed examples beside them, by name.
 *
 * @remarks
 * Run by a person, in their own terminal: `pnpm agent-tools:compare-env-examples`. The example is
 * the model; the output says what the real file lacks, holds in another order or under another
 * section, or has that the example does not name.
 *
 * It shows no value and no comment of a real file: each is dropped as its line is read. A name is
 * shown only when an example holds it, or the code or docs name it as a variable, at `HEAD`; any
 * other is reported by its line number. The output does say which known names the real file holds.
 *
 * It writes no file. It does not run when Claude Code started it or when it has no terminal, which
 * guards against running it there by accident.
 */
import { mayRun } from './may-run.js';
import { openCheckout } from './open-checkout.js';
import { reportEnvExamples } from './report-env-examples.js';

const caller = {
  insideClaudeCode: process.env.CLAUDECODE !== undefined,
  atTerminal: process.stdin.isTTY && process.stdout.isTTY,
};

/** Prints the report; returns whether every file was read. */
function run(): boolean {
  try {
    const { lines, complete } = reportEnvExamples(openCheckout(process.cwd()));
    process.stdout.write(`${lines.join('\n')}\n`);
    return complete;
  } catch {
    process.stderr.write('The committed files could not be read.\n');
    return false;
  }
}

if (!mayRun(caller)) {
  process.stderr.write(
    'Not run. This command reads real env files, so a person runs it in their own terminal.\n',
  );
  process.exitCode = 1;
} else if (!run()) {
  process.exitCode = 1;
}
