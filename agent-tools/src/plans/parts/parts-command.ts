/**
 * The command that names each part of a rule that no case of the rule misses.
 *
 * @packageDocumentation
 */

import { parseFlags } from '../../core/parse-flags.js';
import { readCases, readGround } from '../cases/cases-command.js';
import {
  couldNotRun,
  wronglyCalled,
  type CommandInput,
  type CommandResult,
} from '../command-result.js';
import { onOneLine } from '../print.js';
import { runParts, type PartFound, type PartsRun } from './run-parts.js';

const USAGE = `Usage: pnpm agent-tools:plans:parts [--rule <name>]...

Takes each part out of a rule in turn, runs the rule's own cases, and names each part that no
case misses: such a part needs a case that goes red without it, or it goes. No file is changed.

In a shape, a part is a count, a limit, a pattern, a class, a datatype, a kind of node, a list or a
value to be one of, or sh:closed. In a query, it is a FILTER, with or without NOT EXISTS, an
OPTIONAL, one side of || or &&, or a number that something is compared with, which is read as
one more and as one less.

Not taken out, so read these yourself: in a shape, the target, the path, sh:or, sh:xone, sh:and,
sh:not, sh:node and sh:property; in a query, the patterns of the graph, the paths, UNION, VALUES, the members of
an IN, a text in quotes, the sign of a comparison, and an EXISTS that is the whole of a BIND.

Options:
  --rule <name>  Try the parts of this rule alone. May be given more than once.
  --help         Print this.

Exit codes: 0 when each part was tried and some case misses it, 1 when no case misses one or one
could not be tried, 2 when the run could not be made.`;

const lineOf = ({ rule, file, at, kind, says, notTried }: PartFound): string => {
  const place = at === undefined ? file : `${file}:${at}`;
  const verdict = notTried === undefined ? 'NO CASE' : 'NOT TRIED';
  const reason = notTried === undefined ? [] : [notTried];
  return onOneLine([verdict, rule, place, kind, says, ...reason].join(' | '));
};

/** How many there are, and of each kind, as `5 (3 filter, 2 number)`. */
function count(found: readonly PartFound[]): string {
  const kinds = [...new Set(found.map(({ kind }) => kind))]
    .map((kind) => `${String(found.filter((one) => one.kind === kind).length)} ${kind}`)
    .join(', ');
  const all = String(found.length);
  return kinds === '' ? all : `${all} (${kinds})`;
}

/** What is printed of a run. The last line says also how many parts could not be tried. */
export function printRun({ rules, parts, found }: PartsRun): CommandResult {
  const all = `${String(parts)} parts, rules: ${String(rules)}`;
  if (found.length === 0) {
    return { exitCode: 0, output: [`parts: OK (${all}). Some case misses each.`], errors: [] };
  }
  const noCase = found.filter(({ notTried }) => notTried === undefined);
  const notTried = found.filter((one) => one.notTried !== undefined);
  return {
    exitCode: 1,
    output: [],
    errors: [
      ...found.map(lineOf),
      `parts: ${all}. With no case: ${count(noCase)}. Not tried: ${count(notTried)}.`,
    ],
  };
}

async function tryParts(
  { cwd, fileSystem }: CommandInput,
  only: readonly string[],
): Promise<CommandResult> {
  const ground = await readGround(cwd, fileSystem);
  if (!ground.ok) {
    return couldNotRun(ground.error);
  }
  const cases = await readCases(cwd, fileSystem);
  const run = cases.ok ? await runParts(cases.value.rules, ground.value, only) : cases;
  return run.ok ? printRun(run.value) : couldNotRun(run.error);
}

/** Run the command. */
export async function runPartsCommand(input: CommandInput): Promise<CommandResult> {
  const flags = parseFlags({
    args: [...input.argv],
    options: { rule: { type: 'string', multiple: true }, help: { type: 'boolean' } },
  });
  if (!flags.ok) {
    return wronglyCalled(flags.error.message, USAGE);
  }
  return flags.value.help === true
    ? { exitCode: 0, output: [USAGE], errors: [] }
    : tryParts(input, flags.value.rule ?? []);
}
