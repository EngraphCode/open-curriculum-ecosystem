/**
 * The comparison of the findings with a list that there is already.
 *
 * @packageDocumentation
 */

import { runCapped } from '../../corpus-analysis/run-orchestration.js';
import type {
  HarnessAgent,
  HarnessParallel,
  HarnessPhase,
} from '../../corpus-analysis/workflows/harness-types.js';
import { FINDING_FORM } from './finding-form.js';
import { AT_ONCE, countArg, listArg, numbered, powerArg, textArg } from './run-args.js';
import { COMPARE_SCHEMA, type CompareResult } from './schemas.js';

declare const agent: HarnessAgent;
declare const parallel: HarnessParallel;
declare const phase: HarnessPhase;
declare const args: unknown;

const LACKING = `2. lacking: each thing in the findings that would be useful to AUDIENCE and that the list does not hold. Look above all for exceptions, limits, numbers and the steps of procedures. "what" is the thing itself in one plain sentence, and "nearest" the id of the nearest item, or "none". Findings that lack the same thing are one entry. Few entries, or none, is a good answer.`;

const prompt = (list: string, file: string, lacking: string): string =>
  `Read two files whole, to their last lines, and open nothing else.
THE LIST, which there is already, each item with its id: ${list}
THE FINDINGS, which small agents took out of some texts: ${file}
${FINDING_FORM}
Go by the meaning and not by the words. Use only the findings, and not the paragraphs of the text that stand above them. Give two lists.
1. held: each item of the list that one or more findings hold, with the ids of those findings. "whole" only if somebody who has the findings alone would lose nothing of the item. Else "part", with what is missing in "lacks". An item that no finding here holds is left out.
${lacking}
Copy each id exactly.`;

interface CompareTotals {
  readonly held_whole: readonly string[];
  readonly held_in_part: readonly string[];
  readonly not_held: readonly string[];
  readonly files_lost: readonly string[];
  readonly read: readonly (CompareResult | null)[];
}

export async function main(): Promise<CompareTotals> {
  phase('Compare');
  const folder = textArg(args, 'folder');
  const list = textArg(args, 'list');
  const audience = textArg(args, 'audience');
  const comparer = powerArg(args, 'comparer');
  const items = listArg(args, 'items');
  const lacking = listArg(args, 'skip').includes('lacking')
    ? '2. lacking: leave this list empty.'
    : LACKING.replace('AUDIENCE', () => audience);
  const files = numbered('place-', countArg(args, 'place'));
  const read = await runCapped(
    files,
    AT_ONCE,
    (file) =>
      agent(prompt(list, `${folder}/read/${file}.md`, lacking), {
        label: file,
        phase: 'Compare',
        agentType: 'concept-comparer',
        ...comparer,
        schema: COMPARE_SCHEMA,
      }),
    parallel,
  );
  const held = read.flatMap((one) => one?.held ?? []);
  const whole = new Set(held.filter(({ how }) => how === 'whole').map(({ item }) => item));
  const some = new Set(held.map(({ item }) => item));
  return {
    held_whole: [...whole],
    held_in_part: [...some].filter((item) => !whole.has(item)),
    not_held: items.filter((item) => !some.has(item)),
    files_lost: files.filter((_, i) => !read[i]),
    read,
  };
}
