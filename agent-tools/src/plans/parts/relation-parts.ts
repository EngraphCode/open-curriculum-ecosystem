/**
 * The run that takes each part out of a relation in turn, and asks the relation's own cases whether they miss it.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';
import { derive, type ReadyRelation } from '@oaknational/graph-validate';
import { err, ok, type Result } from '@oaknational/result';

import { readOntology, type PlanningOntology } from '../build-graph.js';
import type { RelationCases, RelationSet } from '../cases/case-form.js';
import type { Ground } from '../cases/lay-case.js';
import {
  neverMade,
  relationDifferences,
  relationName,
  statementsOf,
} from '../cases/relation-cases.js';
import type { CouldNotRunError } from '../command-result.js';
import type { TextFile } from '../file-system.js';
import type { OntologyFiles } from '../read-ontology.js';
import { readRelation, relationFiles } from '../relations.js';
import type { NotMade, Part } from './part.js';
import { partsOfQuery } from './query-parts.js';
import { graphOf, toFound, type PartFound, type PartsRun } from './run-parts.js';

/** A relation without one of its parts, ready to be asked. */
interface ReadyPart {
  readonly part: Part;
  readonly relation: ReadyRelation;
}

/** Whether a relation makes of a graph what a set says, and nothing that it may not. */
function isAsSaid(
  relation: ReadyRelation,
  stated: readonly Quad[],
  set: RelationSet,
  ids: Readonly<Record<string, string>>,
): boolean {
  const made = derive(stated, [relation]);
  return (
    made.ok &&
    relationDifferences(set, statementsOf(made.value.flatMap(({ quads }) => quads)), ids).length ===
      0
  );
}

/** Try every part of one relation, each until a set misses it. */
async function tryRelation(
  whole: ReadyRelation,
  parts: readonly ReadyPart[],
  { relation, sets }: RelationCases,
  ground: Ground,
  ontology: PlanningOntology,
): Promise<Result<readonly Part[], CouldNotRunError>> {
  const { ids } = ground.facts;
  let left = parts;
  for (const [index, set] of sets.entries()) {
    const name = `${relation}, set ${String(index + 1)},`;
    const [never] = neverMade(set, whole, ids);
    if (never !== undefined) {
      return err({ name: 'bad-case', message: `${name} ${never}` });
    }
    const graph = await graphOf(set.changes, ground, ontology);
    if (!graph.ok) {
      return err({ name: 'bad-case', message: `${name} cannot be run: ${graph.error}` });
    }
    const stated = [...graph.value.stated, ...graph.value.onMain];
    if (!isAsSaid(whole, stated, set, ids)) {
      const message = `${name} does not end as it says with the whole relation. Mend that first.`;
      return err({ name: 'bad-case', message });
    }
    left = left.filter((one) => isAsSaid(one.relation, stated, set, ids));
  }
  return ok(left.map(({ part }) => part));
}

/** Read the relation without each part, and say of the others why they cannot be tried. */
function readyParts(
  parts: readonly (Part | NotMade)[],
  file: string,
  terms: readonly Quad[],
): { readonly able: readonly ReadyPart[]; readonly notTried: readonly NotMade[] } {
  const able: ReadyPart[] = [];
  const notTried: NotMade[] = [];
  for (const part of parts) {
    if ('notTried' in part) {
      notTried.push(part);
      continue;
    }
    const text = part.without.ruleQueries[0]?.text ?? '';
    const relation = readRelation({ path: file, text }, terms);
    if (relation.ok) {
      able.push({ part, relation: relation.value });
    } else {
      notTried.push({ ...part, notTried: relation.error.message });
    }
  }
  return { able, notTried };
}

/** The files that are tried, or the first name that is no relation's. */
function filesOf(
  { versioned }: OntologyFiles,
  only: readonly string[] | undefined,
): Result<readonly TextFile[], CouldNotRunError> {
  const all = relationFiles(versioned);
  const names = new Set(all.map(({ path }) => relationName(path)));
  const unknown = only?.find((name) => !names.has(name));
  return unknown === undefined
    ? ok(all.filter(({ path }) => only?.includes(relationName(path)) ?? true))
    : err({ name: 'no-relation', message: `${unknown} is no relation.` });
}

/** Try one relation, and say how many parts it has and which of them to look at. */
async function runOne(
  file: TextFile,
  cases: readonly RelationCases[],
  ground: Ground,
  ontology: PlanningOntology,
): Promise<Result<Omit<PartsRun, 'rules'>, CouldNotRunError>> {
  const rule = relationName(file.path);
  const whole = readRelation(file, ontology.terms);
  if (!whole.ok) {
    return whole;
  }
  const parts = partsOfQuery({ rule, text: file.text });
  const { able, notTried } = readyParts(parts, file.path, ontology.terms);
  const own = cases.find(({ relation }) => relation === rule) ?? { relation: rule, sets: [] };
  const left = await tryRelation(whole.value, able, own, ground, ontology);
  if (!left.ok) {
    return left;
  }
  const at = { rule, file: file.path };
  const found = [
    ...left.value.map((part) => toFound(at, part)),
    ...notTried.map((part) => toFound(at, part, part.notTried)),
  ];
  return ok({ parts: parts.length, found });
}

/** Take each part out of each relation, or out of those that are asked for, and find those that no set misses. */
export async function runRelationParts(
  cases: readonly RelationCases[],
  ground: Ground,
  only?: readonly string[],
): Promise<Result<PartsRun, CouldNotRunError>> {
  const files = filesOf(ground.ontology, only);
  if (!files.ok) {
    return files;
  }
  const ontology = readOntology(ground.ontology);
  if (!ontology.ok) {
    return ontology;
  }
  const found: PartFound[] = [];
  let parts = 0;
  for (const file of files.value) {
    const one = await runOne(file, cases, ground, ontology.value);
    if (!one.ok) {
      return one;
    }
    parts += one.value.parts;
    found.push(...one.value.found);
  }
  return ok({ rules: files.value.length, parts, found });
}
