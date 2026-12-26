/**
 * The refusal of a query that asks a graph which the ontology does not declare. The engine finds
 * nothing in such a graph and says nothing of it, so a rule with a wrong name there would pass every plan.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';
import { readQuery, type QueryPart } from '@oaknational/graph-validate';
import { err, ok, type Result } from '@oaknational/result';

import type { CouldNotRunError } from './command-result.js';
import { namedInQuery } from './named-terms.js';
import { PLAN, RDF_TYPE } from './vocabulary.js';

const IS_GRAPH = 'http://www.w3.org/ns/sparql-service-description#Graph';

/** A name that the engine lets stand against the word before it, as in `GRAPHplan:onMain {`. */
const WORD_AND_NAME = /graph([^:]*:.*)$/iu;

/** The name of the graph that a word of a query asks, as it is written, where it asks one. */
function graphAfter({ text }: QueryPart, next: string | undefined): string | undefined {
  if (text.includes(':')) {
    return next === '{' ? WORD_AND_NAME.exec(text)?.[1] : undefined;
  }
  return /graph$/iu.test(text) ? next : undefined;
}

/** The whole address of each graph that a query asks. */
function graphsIn(text: string): readonly string[] {
  const parts = readQuery(text);
  const form = parts.findIndex((part) => part.kind === 'word' && /^select/iu.test(part.text));
  const opening = parts.slice(0, Math.max(form, 0)).map((part) => part.text);
  const code = parts.filter(({ kind }) => kind !== 'aside');
  return code.flatMap((part, at) => {
    const name = part.kind === 'word' ? graphAfter(part, code[at + 1]?.text) : undefined;
    // Read with the lines that open the query, since those say what its prefix stands for.
    return name === undefined ? [] : [...namedInQuery(`${opening.join('')} ${name}`)].slice(-1);
  });
}

/**
 * Refuse the first of these queries, each by its name, that asks a graph which the terms do not declare as one.
 *
 * @param isRefusedElsewhere - whether another check refuses a query for this name, and says why
 */
export function refuseUnknownGraphs(
  queries: ReadonlyMap<string, string>,
  terms: readonly Quad[],
  isRefusedElsewhere: (graph: string) => boolean = () => false,
): Result<undefined, CouldNotRunError> {
  const declared = new Set(
    terms
      .filter(({ predicate, object }) => predicate.value === RDF_TYPE && object.value === IS_GRAPH)
      .map(({ subject }) => subject.value),
  );
  for (const [query, text] of queries) {
    const unknown = graphsIn(text).find(
      (graph) => !declared.has(graph) && !isRefusedElsewhere(graph),
    );
    if (unknown !== undefined) {
      return err({
        name: 'graph-not-declared',
        message: `${query}: it asks the graph ${unknown}, which the ontology does not declare as an sd:Graph, so it would find nothing there. Write the name of a graph that \`planning.ttl\` declares.`,
      });
    }
  }
  return ok(undefined);
}

/**
 * Refuse a rule that asks what is no graph. A name of the ontology's own that it does not declare at all
 * is left to the rule on undeclared terms, which reads every name of every rule, and of no other query.
 */
export function refuseUnknownGraphsOfRules(
  rules: ReadonlyMap<string, string>,
  terms: readonly Quad[],
): Result<undefined, CouldNotRunError> {
  const known = new Set(terms.map(({ subject }) => subject.value));
  return refuseUnknownGraphs(rules, terms, (graph) => graph.startsWith(PLAN) && !known.has(graph));
}
