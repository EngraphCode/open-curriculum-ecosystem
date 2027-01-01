/**
 * The plans of a case, each written as Turtle and read from that again, as the command reads a plan.
 *
 * @packageDocumentation
 */

import type { PlanningOntology } from '../../build-graph.js';
import type { PlanFault } from '../../check-plans.js';
import type { PlanWithEntries } from '../../entry-facts.js';
import type { PageTerms } from '../../page-terms.js';
import { planWordsOf } from '../../plan-words.js';
import { fileOf } from '../../places.js';
import { pageAsRead, pageFromTurtle } from '../../turtle-page.js';
import { PLAN } from '../../vocabulary.js';
import { pageToTurtle } from './page-to-turtle.js';
import { editsBetween, withEdits, type StatementEdits } from './statement-edits.js';
import type { Converting } from './writing.js';

/** The Turtle of each plan of the base set, and of the work that ended before it, by its file. */
export type BaseTurtle = ReadonlyMap<string, string>;

/** What a case makes of one plan. */
type PlanEdits = StatementEdits & { readonly idBefore?: string };

/** The plans of a case, by what became of them. */
export interface InTurtle {
  /** Each that was read, as the page that the command makes of it. */
  readonly plans: readonly PlanWithEntries[];
  /** Each that was written, with the text of its Turtle. */
  readonly turtle: readonly PlanWithEntries[];
  /** Why a file is no plan that can be read, each as a fault. */
  readonly unread: readonly PlanFault[];
  /** What a page says and its Turtle does not. */
  readonly lost: readonly string[];
  /** Each page that cannot be written as Turtle, with why. */
  readonly notConverted: readonly string[];
  /** What the case makes of each plan that is not as the base set has it, by its file. */
  readonly edits: Readonly<Record<string, PlanEdits>>;
}

/** The name of the file of a plan once it is Turtle. */
export const turtleFile = (file: string): string => file.replace(/\.md$/u, '.ttl');

/** What the pages of a run are converted by. */
export const convertingBy = (ontology: PlanningOntology): Converting => ({
  terms: planWordsOf(ontology).page,
  prose: new Set(
    ontology.terms
      .filter(
        ({ predicate, object }) => predicate.value === `${PLAN}isProse` && object.value === 'true',
      )
      .map(({ subject }) => subject.value),
  ),
});

/** The edits that make a plan, and its text once they are made to the plan of the base set. */
function editedFrom(
  base: BaseTurtle,
  file: string,
  text: string,
): { readonly edit: StatementEdits; readonly text: string } {
  // A plan that is laid in a folder of its repository has its path from there at the end of its own.
  const of = [...base.keys()].find((one) => file.endsWith(one.slice(one.indexOf('/') + 1)));
  const before = of === undefined ? '' : (base.get(of) ?? '');
  const edit = editsBetween(of, before, text);
  return { edit, text: withEdits(before, edit) };
}

/** Read a plan from its Turtle, or say as a fault why it is none. */
async function readOneBack(
  plan: PlanWithEntries,
  terms: PageTerms,
  isOfMain: boolean,
): Promise<PlanWithEntries | PlanFault> {
  const reader = isOfMain ? pageFromTurtle : pageAsRead;
  const page = await reader({ path: plan.path, text: plan.text }, terms, fileOf(plan));
  if (page.ok && page.value !== undefined) {
    return { ...plan, ...page.value };
  }
  const message = page.ok ? 'It speaks of no plan.' : page.error.message;
  return { rule: 'not-read', place: fileOf(plan), message };
}

/** Write each plan as Turtle, and read it back. */
export async function inTurtle(
  plans: readonly PlanWithEntries[],
  ontology: PlanningOntology,
  isOfMain: boolean,
  base: BaseTurtle,
): Promise<InTurtle> {
  const converting = convertingBy(ontology);
  const edits: Record<string, PlanEdits> = {};
  const turtle: PlanWithEntries[] = [];
  const lost: string[] = [];
  const notConverted: string[] = [];
  for (const plan of plans) {
    const made = pageToTurtle(plan.text, converting);
    if (!made.ok) {
      notConverted.push(`${made.error}: ${fileOf(plan)}`);
      continue;
    }
    lost.push(...made.value.lost);
    const inFile = { ...plan, path: turtleFile(plan.path) };
    const { edit, text } = editedFrom(base, fileOf(inFile), made.value.text);
    if (edit.takes ?? edit.puts ?? plan.idBefore) {
      edits[fileOf(inFile)] =
        plan.idBefore === undefined ? edit : { ...edit, idBefore: plan.idBefore };
    }
    turtle.push({ ...inFile, text });
  }
  const back = await Promise.all(
    turtle.map(async (plan) => readOneBack(plan, converting.terms, isOfMain)),
  );
  return {
    plans: back.flatMap((one) => ('rule' in one ? [] : [one])),
    unread: back.flatMap((one) => ('rule' in one ? [one] : [])),
    turtle,
    lost,
    notConverted,
    edits,
  };
}
