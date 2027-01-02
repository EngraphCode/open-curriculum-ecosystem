/**
 * The run that takes each part out of a rule in turn, and asks the rule's own cases whether they miss it.
 *
 * @remarks Only the rule itself is run, whole and without the part, since a part of one rule changes
 * nothing that another finds.
 * A part is tried until a case misses it.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import { readOntology, type PlanningGraph, type PlanningOntology } from '../build-graph.js';
import { buildFromReadable } from '../check-plans.js';
import type { Change, RuleCases } from '../cases/case-form.js';
import { layCase, type Ground } from '../cases/lay-case.js';
import { readMain } from '../cases/read-main.js';
import type { ReadsOntology } from '../cases/stamp-case.js';
import type { CouldNotRunError } from '../command-result.js';
import { withoutUnread } from '../linked-with-unread.js';
import type { NotMade, Part, PartSeen } from './part.js';
import { readParts, type RuleParts } from './read-parts.js';
import { refusedByEach, type Refused } from './try-rule.js';

/** A part that a builder has to look at. */
export interface PartFound extends PartSeen {
  readonly rule: string;
  /** The file of the rule, from the folder of the ontology. */
  readonly file: string;
  /** Why the rule could not be run without it. None where it ran, and no case missed it. */
  readonly notTried?: string;
}

export interface PartsRun {
  readonly rules: number;
  readonly parts: number;
  readonly found: readonly PartFound[];
}

export function toFound(
  { rule, file }: Pick<RuleParts, 'rule' | 'file'>,
  { kind, says, at }: PartSeen,
  notTried?: string,
): PartFound {
  return {
    kind,
    says,
    rule,
    file,
    ...(at !== undefined && { at }),
    ...(notTried !== undefined && { notTried }),
  };
}

/** What a case changes, and the places where its rule finds something, an error or not, certain or not. */
interface CaseSet {
  readonly name: string;
  readonly changes: readonly Change[];
  readonly wanted: ReadonlySet<string>;
  /** For a place, the message there. */
  readonly says: Readonly<Record<string, string>>;
}

/** The sets of one rule's cases. */
function setsOf({ rule, refused, twins }: RuleCases): readonly CaseSet[] {
  const start = `${rule} at `;
  const ofThis = (names: readonly string[]): readonly string[] =>
    names
      .filter((one) => one.startsWith(start))
      .map((one) => one.slice(start.length).replace(/, for a review$/u, ''));
  return [
    ...refused.map(({ at, asksAt, changes, also, alsoAsks, notCertain, says }, index) => ({
      name: `${rule}, refused ${String(index + 1)},`,
      changes,
      wanted: new Set([...at, ...asksAt, ...ofThis([...also, ...alsoAsks, ...notCertain])]),
      says,
    })),
    ...twins.map(({ changes, notCertain }, index) => ({
      name: `${rule}, twin ${String(index + 1)},`,
      changes,
      wanted: new Set(ofThis(notCertain)),
      says: {},
    })),
  ];
}

/** Lay one case over the base set, and make its graph of what can be read of it. */
export async function graphOf(
  changes: readonly Change[],
  ground: Ground,
  base: PlanningOntology,
): Promise<Result<PlanningGraph, string>> {
  const reads: ReadsOntology = (files) =>
    files === ground.ontology ? ok(base) : readOntology(files);
  const laid = await layCase(ground, changes, reads);
  if (!laid.ok) {
    return laid;
  }
  const { places, ontology: files } = laid.value;
  const ontology = reads(files);
  if (!ontology.ok) {
    return err(ontology.error.message);
  }
  const main = await readMain(laid.value, ontology.value);
  if (!main.ok) {
    return main;
  }
  const run = withoutUnread({ ...laid.value, main: main.value });
  const built = await buildFromReadable(run, ontology.value, places, []);
  if (!built.ok) {
    return err(built.error.message);
  }
  const { graph } = built.value;
  return graph === undefined ? err('No graph can be made of its files.') : ok(graph);
}

/** Whether a rule refuses a set where the case says, and with the message that it gives, if it gives one. */
const endsAs = (refused: Refused, { wanted, says }: CaseSet): boolean =>
  refused.size === wanted.size &&
  [...refused].every(
    ([place, message]) => wanted.has(place) && (says[place] ?? message) === message,
  );

/** What is left to look at after some cases: the parts that none has missed, and those that cannot be tried. */
interface Left {
  readonly parts: readonly Part[];
  readonly notTried: readonly PartFound[];
}

/** Take out of the run each part without which the rule cannot be run, and say why. */
async function siftParts(
  rule: RuleParts,
  parts: readonly Part[],
  graph: PlanningGraph,
  now: string,
): Promise<Left> {
  const able: Part[] = [];
  const notTried: PartFound[] = [];
  for (const part of parts) {
    const alone = await refusedByEach(rule.address, [part.without], graph, now);
    if (alone.ok) {
      able.push(part);
    } else {
      notTried.push(toFound(rule, part, alone.error));
    }
  }
  return { parts: able, notTried };
}

/** Run one case over the whole rule and the rule without each part, and give the parts that the case does not miss. */
async function tryCase(
  rule: RuleParts,
  parts: readonly Part[],
  set: CaseSet,
  ground: Ground,
  ontology: PlanningOntology,
): Promise<Result<Left, CouldNotRunError>> {
  const bad = (why: string): Result<never, CouldNotRunError> =>
    err({ name: 'bad-case', message: `${set.name} ${why}` });
  const graph = await graphOf(set.changes, ground, ontology);
  if (!graph.ok) {
    return bad(`cannot be run: ${graph.error}`);
  }
  const run = async (some: readonly Part[]): Promise<Result<readonly Refused[], string>> => {
    const forms = [rule.whole, ...some.map(({ without }) => without)];
    return refusedByEach(rule.address, forms, graph.value, ground.facts.now);
  };
  const together = await run(parts);
  // One part that the engine cannot do without stops the run of them all.
  const left = together.ok
    ? { parts, notTried: [] }
    : await siftParts(rule, parts, graph.value, ground.facts.now);
  const refused = together.ok ? together : await run(left.parts);
  if (!refused.ok) {
    return bad(`cannot be run: ${refused.error}`);
  }
  const [whole, ...others] = refused.value;
  if (whole === undefined || !endsAs(whole, set)) {
    return bad('does not end as it says with the whole rule. Mend that first.');
  }
  return ok({
    parts: left.parts.filter((_, index) => endsAs(others[index] ?? new Map(), set)),
    notTried: left.notTried,
  });
}

/** Try every part of one rule, each until a case misses it. */
async function tryRule(
  rule: RuleParts,
  cases: readonly RuleCases[],
  ground: Ground,
  ontology: PlanningOntology,
): Promise<Result<readonly PartFound[], CouldNotRunError>> {
  let parts: readonly Part[] = rule.parts.filter((part): part is Part => 'without' in part);
  const notTried = rule.parts
    .filter((part): part is NotMade => 'notTried' in part)
    .map((part) => toFound(rule, part, part.notTried));
  for (const set of cases.filter((one) => one.rule === rule.rule).flatMap(setsOf)) {
    const left = await tryCase(rule, parts, set, ground, ontology);
    if (!left.ok) {
      return left;
    }
    ({ parts } = left.value);
    notTried.push(...left.value.notTried);
  }
  return ok([...parts.map((part) => toFound(rule, part)), ...notTried]);
}

/**
 * Take each part out of each rule in turn, and find those that no case of the rule misses.
 *
 * @param only - the rules that are tried, in place of all of them
 */
export async function runParts(
  cases: readonly RuleCases[],
  ground: Ground,
  only: readonly string[],
): Promise<Result<PartsRun, CouldNotRunError>> {
  const ontology = readOntology(ground.ontology);
  if (!ontology.ok) {
    return ontology;
  }
  const rules = readParts(ground.ontology, ontology.value, only);
  if (!rules.ok) {
    return rules;
  }
  const found: PartFound[] = [];
  for (const rule of rules.value) {
    const ofRule = await tryRule(rule, cases, ground, ontology.value);
    if (!ofRule.ok) {
      return ofRule;
    }
    found.push(...ofRule.value);
  }
  const parts = rules.value.reduce((sum, rule) => sum + rule.parts.length, 0);
  return ok({ rules: rules.value.length, parts, found });
}
