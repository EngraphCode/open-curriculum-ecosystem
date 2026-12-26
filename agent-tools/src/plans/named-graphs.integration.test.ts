/** Proves, from source, that a query that asks a graph which the ontology does not declare is refused, and never finds nothing in silence. */

import { unwrap, type Result } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { askAnswers } from './answer-queries.js';
import { buildGraph, readOntology } from './build-graph.js';
import type { CouldNotRunError } from './command-result.js';
import { NO_LISTS } from './list-facts.js';
import { NO_PLACES, ontologyFiles, plansOf } from './test-helpers/samples.js';
import { PLAN } from './vocabulary.js';

const PREFIXES = `PREFIX plan: <${PLAN}>\nPREFIX : <${PLAN}>\n`;
const asking = (graph: string): string =>
  `${PREFIXES}# Not GRAPH plan:title {\nSELECT ?plan WHERE { ?plan plan:title "GRAPH plan:title {" . ${graph}{ ?plan plan:title ?was } }`;

const NO_GRAPH: readonly string[] = [
  'GRAPH plan:hasCriterion',
  'graph # which\n plan:hasCriterion ',
  'GRAPHplan:hasCriterion',
  'graph:hasCriterion',
  `GRAPH<${PLAN}hasCriterion>`,
  'GRAPH <http://www.w3.org/2000/01/rdf-schema#label>',
];
const A_GRAPH: readonly string[] = [
  'GRAPH plan:onMain',
  'GRAPHplan:onMain',
  'graph:onMain',
  `GRAPH <${PLAN}onMain>`,
  '?plan plan:serves ?graph . OPTIONAL',
];

/** What a query is refused with, in one line, or that it is read. */
const outcomeOf = (result: Result<unknown, CouldNotRunError>): string =>
  result.ok ? 'read' : `${result.error.name}: ${result.error.message}`;

const readRule = (text: string): string =>
  outcomeOf(readOntology({ ...ontologyFiles, ruleQueries: [{ path: 'asks.rq', text }] }));

/** Ask one answer query of the sample plans. */
async function ask(text: string): Promise<string> {
  const ontology = unwrap(readOntology(ontologyFiles));
  const set = { repositories: ['alpha'], plans: plansOf(), records: [], main: [], lists: NO_LISTS };
  const graph = unwrap(await buildGraph(set, ontology, NO_PLACES));
  return outcomeOf(askAnswers(graph, new Map([['idle', text]]), []));
}

describe('a rule that asks a graph', () => {
  it.each(NO_GRAPH)('is refused where that is none that is declared, as %j', (graph) => {
    expect(readRule(asking(graph))).toMatch(/^graph-not-declared: asks: .*sd:Graph/u);
  });

  it('is left to the rule on undeclared terms where the ontology has no such name', () => {
    expect(readRule(asking('GRAPH plan:onMian'))).toBe('read');
  });

  it.each(A_GRAPH)('is read where it is declared, or where it asks none, as %j', (graph) => {
    expect(readRule(asking(graph))).toBe('read');
  });
});

describe('an answer query that asks a graph', () => {
  it('is refused where that is none that is declared, and is asked where it is', async () => {
    expect(await ask(asking('GRAPH plan:hasCriterion'))).toMatch(
      /^graph-not-declared: idle\.rq: /u,
    );
    expect(await ask(asking('GRAPH plan:onMian'))).toMatch(/^graph-not-declared: /u);
    expect(await ask(asking('GRAPH plan:onMain'))).toBe('read');
  });
});
