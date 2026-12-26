/**
 * The command that names each part of a rule that no case of the rule misses.
 *
 * @packageDocumentation
 */

import { ok, type Result } from '@oaknational/result';

import { parseFlags } from '../../core/parse-flags.js';
import { readCases, readGround } from '../cases/cases-command.js';
import type { Ground } from '../cases/lay-case.js';
import type { AllCases } from '../cases/run-cases.js';
import {
  couldNotRun,
  wronglyCalled,
  type CommandInput,
  type CommandResult,
  type CouldNotRunError,
} from '../command-result.js';
import { onOneLine } from '../print.js';
import { runRelationParts } from './relation-parts.js';
import { runParts, type PartFound, type PartsRun } from './run-parts.js';

/** What no run takes out. It ends every run, so that a clean end is not read as full cover. */
const NOT_TAKEN =
  'Not taken out, so read these yourself: in a shape, the target, the path, sh:node, sh:property, ' +
  'sh:ignoredProperties, and an sh:or, sh:xone or sh:and as a whole; in a query, the patterns of ' +
  'the graph, the paths, a text in quotes, a number beside no sign, a NOT or an EXISTS inside a ' +
  'condition, a MINUS or a HAVING as a whole, and what a SELECT, a GROUP BY or a BIND works out, but for the conditions in it.';

const USAGE = `Usage: pnpm agent-tools:plans:parts [--rule <name>]... [--relation <name>]...

Takes each part out of a rule in turn, runs the rule's own cases, and names each part that no
case misses: such a part needs a case that goes red without it, or it goes. No file is changed.

In a shape, a part is a count, a limit, a pattern, a class, a datatype, a kind of node, sh:hasValue,
sh:closed, an sh:not, a list of sh:in and each value of it, or a member of sh:or, sh:xone or sh:and.
Each limit is also read as one more and as one less, but for a count under 0 and a least count of 0,
which is the count taken out. In a query, a part is a FILTER, with or without NOT EXISTS, an OPTIONAL,
one side of || or &&, a branch of a UNION, a member of an IN or a row of VALUES. A sign that compares
is read as its neighbour (< and <=, > and >=, = and !=), and a number beside one as one more and as
one less. Each member of a list is tried, however long the list is.

${NOT_TAKEN}

Options:
  --rule <name>      Try the parts of this rule alone. May be given more than once.
  --relation <name>  Try the parts of this relation alone, which is read as a query, against the sets
                     that its own cases say what it makes of. May be given more than once.
  --help             Print this.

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

/** What is printed of a run. The last line but one says also how many parts could not be tried. */
export function printRun({ rules, parts, found }: PartsRun): CommandResult {
  const all = `${String(parts)} parts, rules: ${String(rules)}`;
  if (found.length === 0) {
    return {
      exitCode: 0,
      output: [`parts: OK (${all}). Some case misses each.`, NOT_TAKEN],
      errors: [],
    };
  }
  const noCase = found.filter(({ notTried }) => notTried === undefined);
  const notTried = found.filter((one) => one.notTried !== undefined);
  return {
    exitCode: 1,
    output: [],
    errors: [
      ...found.map(lineOf),
      `parts: ${all}. With no case: ${count(noCase)}. Not tried: ${count(notTried)}.`,
      NOT_TAKEN,
    ],
  };
}

/** A run of no rule. */
const NONE: PartsRun = { rules: 0, parts: 0, found: [] };

const joined = (a: PartsRun, b: PartsRun): PartsRun => ({
  rules: a.rules + b.rules,
  parts: a.parts + b.parts,
  found: [...a.found, ...b.found],
});

/** The rules and the relations that are tried. With neither, all are. */
interface Chosen {
  readonly rules: readonly string[];
  readonly relations: readonly string[];
}

/** Try the parts of the rules, and then those of the relations. */
async function runBoth(
  cases: AllCases,
  ground: Ground,
  { rules, relations }: Chosen,
): Promise<Result<PartsRun, CouldNotRunError>> {
  const isAll = rules.length === 0 && relations.length === 0;
  const ofRules = isAll || rules.length > 0 ? await runParts(cases.rules, ground, rules) : ok(NONE);
  if (!ofRules.ok) {
    return ofRules;
  }
  const only = isAll ? undefined : relations;
  const ofRelations = await runRelationParts(cases.relations, ground, only);
  return ofRelations.ok ? ok(joined(ofRules.value, ofRelations.value)) : ofRelations;
}

async function tryParts({ cwd, fileSystem }: CommandInput, chosen: Chosen): Promise<CommandResult> {
  const ground = await readGround(cwd, fileSystem);
  if (!ground.ok) {
    return couldNotRun(ground.error);
  }
  const cases = await readCases(cwd, fileSystem);
  const run = cases.ok ? await runBoth(cases.value, ground.value, chosen) : cases;
  return run.ok ? printRun(run.value) : couldNotRun(run.error);
}

/** Run the command. */
export async function runPartsCommand(input: CommandInput): Promise<CommandResult> {
  const flags = parseFlags({
    args: [...input.argv],
    options: {
      rule: { type: 'string', multiple: true },
      relation: { type: 'string', multiple: true },
      help: { type: 'boolean' },
    },
  });
  if (!flags.ok) {
    return wronglyCalled(flags.error.message, USAGE);
  }
  return flags.value.help === true
    ? { exitCode: 0, output: [USAGE], errors: [] }
    : tryParts(input, {
        rules: flags.value.rule ?? [],
        relations: flags.value.relation ?? [],
      });
}
