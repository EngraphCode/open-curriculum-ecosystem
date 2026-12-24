/**
 * Whether this ontology is the home of a kind of fact, and whether that kind is
 * one that planning declares, and has no other home.
 *
 * The kinds are declared in the planning ontology, and so is the rule that each
 * has one home. The planning command does not read this ontology, so the rule is
 * run here, over the terms of both.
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

/** The kinds that are said to have a home, and that nothing declares to be a kind of fact. */
function notDeclared(terms: readonly Quad[]): readonly string[] {
  const kinds = new Set(
    terms
      .filter(
        ({ predicate, object }) =>
          predicate.value === RDF_TYPE && object.value === `${PLAN}KindOfFact`,
      )
      .map(({ subject }) => subject.value),
  );
  return terms
    .filter(({ predicate, object }) => predicate.value === IS_HOME_OF && !kinds.has(object.value))
    .map(({ object }) => object.value);
}

/** The want of any home in the usage events ontology, without which its kind of fact would have none. */
function noHome(usageTerms: readonly Quad[]): readonly string[] {
  return usageTerms.some(({ predicate }) => predicate.value === IS_HOME_OF)
    ? []
    : [
        'The usage events ontology is the home of no kind of fact. Say with plan:isHomeOf which kind its events are the home of.',
      ];
}

/**
 * Say, each as one line, which kind of fact has two homes, or has one and is not
 * declared, and whether the usage events ontology is the home of none.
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
        ...notDeclared(data).map(
          (kind) => `${kind} has a home, and is declared as no kind of fact`,
        ),
        ...noHome(usageTerms),
      ])
    : found;
}
