/**
 * What the words of a job card's steps and commands say of files and folders, as statements that a
 * rule can compare with what the card names.
 *
 * @packageDocumentation
 */

import { literal, namedNode, quad } from '@oaknational/graph-core/data-factory';
import type { Quad } from '@oaknational/graph-core/term';
import type { PlanOrigin } from '@oaknational/graph-ingest/front-matter';

import { keyOf } from './place-facts.js';
import { pathsInBackticks, wordsOfCommand, type SaidWord } from './said-words.js';
import { PLAN, PLANNING, RDF_TYPE } from './vocabulary.js';

const XSD_BOOLEAN = 'http://www.w3.org/2001/XMLSchema#boolean';

const COMMAND = `${PLAN}command`;
/** The fields in which a step is told in words. */
const TOLD: ReadonlySet<string> = new Set(
  ['precondition', 'action', 'recognises', 'expected', 'evidence'].map((name) => PLAN + name),
);

/** The words of one field that may speak of a file. */
function wordsIn({ predicate, object }: Quad): readonly SaidWord[] {
  if (predicate.value === COMMAND) {
    return wordsOfCommand(object.value);
  }
  return TOLD.has(predicate.value) ? pathsInBackticks(object.value) : [];
}

/**
 * Give the keys of the places that a word may mean, in the form in which places are compared. A
 * path starts at the root of the card's own repository, or with the name of another. A command
 * never starts one with the name of its own, since it is run there. A path from the root of the
 * disk, or one that goes up, means no place that a card can name.
 */
function keysOf(text: string, repository: string, isCommand: boolean): readonly string[] {
  const path = text.replace(/^(?:\.\/+)+|^\.$/u, '');
  if (path.startsWith('/') || path.split('/').includes('..')) {
    return [];
  }
  const startsAtHome = path === repository || path.startsWith(`${repository}/`);
  const asTyped = path.includes('/') && !(isCommand && startsAtHome) ? [keyOf(path)] : [];
  return [keyOf(`${repository}/${path}`), ...asTyped];
}

/** Say of each word that may speak of a file where it stands, and which places it may mean. */
export function saidFacts(
  quads: readonly Quad[],
  origins: ReadonlyMap<string, PlanOrigin>,
): readonly Quad[] {
  const said = quads.flatMap((statement) => {
    const repository = origins.get(statement.subject.value)?.repository;
    return repository === undefined
      ? []
      : wordsIn(statement).map((word) => ({ ...word, statement, repository }));
  });
  return said.flatMap(({ text, isPath, statement, repository }, index) => {
    const node = namedNode(`${PLANNING}/said/${String(index + 1)}`);
    const { subject, predicate } = statement;
    const keys = keysOf(text, repository, predicate.value === COMMAND);
    return [
      quad(node, namedNode(RDF_TYPE), namedNode(`${PLAN}SaidWord`)),
      quad(node, namedNode(`${PLAN}isPath`), literal(String(isPath), namedNode(XSD_BOOLEAN))),
      quad(node, namedNode(`${PLAN}saidBy`), subject),
      quad(node, namedNode(`${PLAN}saidIn`), namedNode(predicate.value)),
      quad(node, namedNode(`${PLAN}saidText`), literal(text)),
      ...[...new Set(keys)].map((key) => quad(node, namedNode(`${PLAN}mayMean`), literal(key))),
    ];
  });
}
