/**
 * Shows how the real env files differ from the committed examples beside them, by name.
 *
 * @remarks
 * Run by a person or an agent: `pnpm agent-tools:compare-env-examples`. The example is the model;
 * the output says what the real file lacks, holds in another order or under another section, or has
 * that the example does not name.
 *
 * It shows no value and no comment of a real file: each is dropped as its line is read. A name is
 * shown only when an example holds it, or the code or docs name it as a variable, at `HEAD`; any
 * other is reported by its line number. The output does say which known names the real file holds.
 *
 * It writes no file. `--help` gives the exit codes.
 */
import { openCheckout } from './open-checkout.js';
import { reportEnvExamples } from './report-env-examples.js';

const HELP = `Shows how the real env files differ from the committed examples beside them, by name.

Exit 0: every file was read whole, whether or not they differ.
Exit 1: a file was not read, or was read only in part, and the report says which;
  or git could not read the committed files, and there is no report,
  only a line on stderr.

A quote left open that a later line closes reads as one value; names inside it are not seen.
`;

/** Prints the report; returns whether every file was read whole. */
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

if (process.argv.includes('--help')) {
  process.stdout.write(HELP);
} else if (!run()) {
  process.exitCode = 1;
}
