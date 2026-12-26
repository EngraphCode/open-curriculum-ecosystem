/**
 * Which cases a run is of, and whether each rule has its cases, in the file of its family.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import { PLAN_FILE_ERROR_NAMES } from '@oaknational/graph-ingest/front-matter';
import { ok, type Result } from '@oaknational/result';

import { ruleName, ruleNames, type PlanningOntology } from '../build-graph.js';
import type { CouldNotRunError } from '../command-result.js';
import type { OntologyFiles } from '../read-ontology.js';
import { readTurtle } from '../read-turtle.js';
import { rulesInShapes } from '../rule-facts.js';
import { RULE_BASE } from '../vocabulary.js';
import type { RuleCases } from './case-form.js';

/** The cases of a rule, and the family whose file they are in. */
export interface PlacedCases extends RuleCases {
  readonly family: string;
}

/** What a run is of: these rules, and the rules of these families. With neither, it is of all. */
export interface Choice {
  readonly rules: readonly string[];
  readonly families: readonly string[];
}

/** The family of the faults of the loader, which no file of rules speaks of. */
const READING = 'reading';
const FAMILIES = 'rules/';

/** The family of each rule: the name of the file of shapes that it is in, or of the file that says what the query calculates. */
export function familiesOf(
  { terms, shapes }: OntologyFiles,
  ontology: PlanningOntology,
): Result<ReadonlyMap<string, string>, CouldNotRunError> {
  const rules = new Set(ruleNames(ontology));
  const families = new Map<string, string>(PLAN_FILE_ERROR_NAMES.map((name) => [name, READING]));
  for (const file of [...terms.filter(({ path }) => path.startsWith(FAMILIES)), ...shapes]) {
    const quads = readTurtle([file]);
    if (!quads.ok) {
      return quads;
    }
    const spokenOf = shapes.includes(file)
      ? [...rulesInShapes(quads.value)]
      : quads.value.map(({ subject }) => subject.value).filter((one) => one.startsWith(RULE_BASE));
    for (const rule of spokenOf.map(ruleName).filter((name) => rules.has(name))) {
      families.set(rule, posix.basename(file.path, '.ttl'));
    }
  }
  return ok(families);
}

/** The cases that a run is of, and what is wrong with where they are. */
export interface ChosenCases {
  readonly cases: readonly PlacedCases[];
  readonly wrong: readonly string[];
}

/** The rules that have no case, the cases of no rule, and those that are not where they belong. */
function misplaced(
  wanted: readonly string[],
  cases: readonly PlacedCases[],
  rules: readonly string[],
  families: ReadonlyMap<string, string>,
): readonly string[] {
  const covered = cases.map(({ rule }) => rule);
  return [
    ...wanted.filter((rule) => !covered.includes(rule)).map((rule) => `${rule} has no case`),
    ...covered
      .filter((rule, index) => !rules.includes(rule) || covered.indexOf(rule) !== index)
      .map((rule) => `${rule} is no rule, or has its cases in two places`),
    ...cases.flatMap(({ rule, family }) => {
      const own = families.get(rule);
      return own === undefined || own === family
        ? []
        : [`${rule} has its cases in ${family}.json, and its family is ${own}`];
    }),
  ];
}

/** Choose the cases of a run. A name that is no rule's or no family's is wrong, and so is a rule with no case. */
export function chooseCases(
  all: readonly PlacedCases[],
  { rules: named, families: chosen }: Choice,
  ontology: PlanningOntology,
  families: ReadonlyMap<string, string>,
): ChosenCases {
  const rules = [...ruleNames(ontology), ...PLAN_FILE_ERROR_NAMES];
  if (named.length === 0 && chosen.length === 0) {
    return { cases: all, wrong: misplaced(rules, all, rules, families) };
  }
  const known = new Set(families.values());
  const ofFamilies = rules.filter((rule) => chosen.includes(families.get(rule) ?? ''));
  const wanted = [...new Set([...named, ...ofFamilies])];
  const cases = all.filter(({ rule, family }) => wanted.includes(rule) || chosen.includes(family));
  return {
    cases,
    wrong: [
      ...chosen.filter((name) => !known.has(name)).map((name) => `${name} is no family of rules`),
      ...misplaced(wanted, cases, rules, families),
    ],
  };
}
