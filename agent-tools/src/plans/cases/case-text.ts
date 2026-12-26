/**
 * What a case does to the text of one file.
 *
 * @packageDocumentation
 */

import type { PlanText } from '@oaknational/graph-ingest/front-matter';
import { err, mapErr, ok, type Result } from '@oaknational/result';

import type { PlanningOntology } from '../build-graph.js';
import { fileOf } from '../places.js';
import { stamp, withAgreementOpen } from '../stamp.js';

/** What stands in a case for the id of the plan of a file. */
const ID_OF = /\{id of ([^{}]+)\}/gu;

/** Put the id of its plan in the place of each `{id of <file>}`, where one of the plans has that file. */
export const putIdsOfFiles = (text: string, plans: readonly PlanText[]): string =>
  text.replaceAll(ID_OF, (all, file: string) => {
    const plan = plans.find(({ repository, path }) => `${repository}/${path}` === file);
    return OWN_ID.exec(plan?.text ?? '')?.[1] ?? all;
  });

const ID_LINE = /^ *(?:- )?id: (\S+)$/gmu;
/** The ids of a copy differ from those of its file in their first eight digits. */
const COPY_DIGITS = 8;

/** The ids that a plan gives, its own and those of its parts. */
export const idsOf = (text: string): readonly string[] => [
  ...new Set([...text.matchAll(ID_LINE)].map(([, id = '']) => id)),
];

/** A copy of a plan in which each id that the plan gives is another, wherever it stands. */
export function copyOf(text: string, count: number): string {
  const other = (id: string): string => (0xb0000000 + count).toString(16) + id.slice(COPY_DIGITS);
  return idsOf(text).reduce((copy, id) => copy.replaceAll(id, other(id)), text);
}

export function retitled(text: string, title: string | undefined): string {
  return title === undefined
    ? text
    : text.replace(/^title: .*$/mu, `title: ${title}`).replace(/^# .*$/mu, `# ${title}`);
}

export function replaceOnce(text: string, from: string, to: string): Result<string, string> {
  const parts = text.split(from);
  return parts.length === 2
    ? ok(parts.join(to))
    : err(`has ${JSON.stringify(from)} ${String(parts.length - 1)} times, and not once`);
}

/** A mint that gives the same each time, so that a case is the same in every run. */
export const MINT = {
  now: 0x1a2b0000000 * 16,
  digits: (count: number): string => '0'.repeat(count),
};

/** The text of a plan with its agreement made to it as it stands, and stamped, or why it cannot be. */
export async function agreedAsItStands(
  plan: PlanText,
  ontology: PlanningOntology,
): Promise<Result<string, string>> {
  const agreed = { ...plan, text: withAgreementOpen(plan.text) };
  return mapErr(await stamp(agreed, MINT, ontology), (faults) =>
    ['cannot be agreed to:', ...faults.map(({ message }) => message)].join(' '),
  );
}

const VERSION_LINE = /^version: .*$/mu;
const OWN_ID = /^id: (.*)$/mu;

/** A text with one of its lines as another text has it. */
const withLineOf = (text: string, other: string, line: RegExp): string =>
  text.replace(line, line.exec(other)?.[0] ?? '');

/**
 * Stamp a changed file, and let its agreement be to the text as it now is. A file that cannot be
 * read stays as it is, for the check to say so.
 */
export async function stamped(
  plan: PlanText,
  kept: ReadonlySet<string>,
  ontology: PlanningOntology,
): Promise<string> {
  const { text } = plan;
  const file = fileOf(plan);
  const agreed = kept.has(`agreement of ${file}`) ? text : withAgreementOpen(text);
  const stampedText = await stamp({ ...plan, text: agreed }, MINT, ontology);
  if (!stampedText.ok) {
    return text;
  }
  const fresh = stampedText.value;
  const versioned = kept.has(`version of ${file}`) ? withLineOf(fresh, text, VERSION_LINE) : fresh;
  return kept.has(`card id of ${file}`) ? withLineOf(versioned, text, OWN_ID) : versioned;
}
