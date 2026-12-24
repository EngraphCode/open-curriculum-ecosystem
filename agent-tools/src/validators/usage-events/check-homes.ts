/**
 * Whether each kind of fact that planning declares has one home, in the planning
 * ontology or in this one, and each kind that has a home is declared.
 *
 * The kinds are declared in the planning ontology, and so is the rule that none
 * has two homes. The planning command does not read this ontology, so the homes
 * are checked here, over the terms of both.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';
import { check } from '@oaknational/graph-validate';
import { err, ok, type Result } from '@oaknational/result';

import { hasRules, readOntology } from '../../plans/build-graph.js';
import { noRuleIn, type CouldNotRunError } from '../../plans/command-result.js';
import type { PlanFileSystem } from '../../plans/file-system.js';
import { ONTOLOGY_FOLDER, readOntologyFiles } from '../../plans/read-ontology.js';
import { PLAN, RDF_TYPE } from '../../plans/vocabulary.js';

const HOMES_RULES = `${ONTOLOGY_FOLDER}/shapes/homes.ttl`;

const IS_HOME_OF = `${PLAN}isHomeOf`;

/** Say of each kind that has a home and is not declared, and of each that is declared and has none, what is wrong. */
function unmatched(terms: readonly Quad[]): readonly string[] {
  const declared = new Set(
    terms
      .filter(
        ({ predicate, object }) =>
          predicate.value === RDF_TYPE && object.value === `${PLAN}KindOfFact`,
      )
      .map(({ subject }) => subject.value),
  );
  const housed = new Set(
    terms
      .filter(({ predicate }) => predicate.value === IS_HOME_OF)
      .map(({ object }) => object.value),
  );
  return [
    ...[...housed]
      .filter((kind) => !declared.has(kind))
      .map((kind) => `${kind} has a home, and is declared as no kind of fact`),
    ...[...declared]
      .filter((kind) => !housed.has(kind))
      .map(
        (kind) =>
          `${kind} is declared as a kind of fact, and has no home. Say with plan:isHomeOf which type of document is its home.`,
      ),
  ];
}

/**
 * Say, each as one line, which kind of fact has two homes, has none, or has one
 * and is not declared.
 *
 * With no rule to hold the homes to, nothing would be found wrong, so that is an error.
 */
export async function checkHomes(
  cwd: string,
  fileSystem: PlanFileSystem,
  usageTerms: readonly Quad[],
): Promise<Result<readonly string[], CouldNotRunError>> {
  const files = await readOntologyFiles(cwd, fileSystem, [HOMES_RULES]);
  const planning = files.ok ? readOntology(files.value) : files;
  if (!planning.ok) {
    return planning;
  }
  if (!hasRules(planning.value)) {
    return err(noRuleIn(HOMES_RULES));
  }
  const { terms, shapes, ruleQueries } = planning.value;
  const data = [...terms, ...usageTerms];
  const found = await check({ data, shapes, ruleQueries, values: {} });
  return found.ok
    ? ok([
        ...found.value.map(({ subject, message }) => `${subject.value}: ${message}`),
        ...unmatched(data),
      ])
    : found;
}
