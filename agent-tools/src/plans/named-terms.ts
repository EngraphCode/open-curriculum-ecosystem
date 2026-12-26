/**
 * The addresses that a rule names, whether it is a query or a shape, so that a rule on the ontology
 * can ask whether each is declared.
 *
 * @remarks A query is read by the reader that `graph-validate` has for it, so what stands in a
 * comment or in a text is no name.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';
import { readQuery, type QueryPart } from '@oaknational/graph-validate';

const isPrefixWord = (part: QueryPart | undefined): boolean =>
  part?.kind === 'word' && /^prefix$/iu.test(part.text);

/** What each prefix stands for. */
type Prefixes = ReadonlyMap<string, string>;

/** The whole address that a piece of a query names. One whose prefix is not declared stays as it is written. */
function addressOf({ kind, text }: QueryPart, prefixes: Prefixes): string | undefined {
  if (kind === 'address') {
    return text.slice(1, -1);
  }
  if (kind !== 'word' || !text.includes(':') || text.startsWith('_:')) {
    return undefined;
  }
  const colon = text.indexOf(':');
  const start = prefixes.get(text.slice(0, colon));
  return start === undefined ? text : `${start}${text.slice(colon + 1)}`;
}

/** Every address that a query names, each whole. Of a `PREFIX` line, neither the prefix nor its address is one. */
export function namedInQuery(text: string): ReadonlySet<string> {
  const code = readQuery(text).filter(({ kind }) => kind !== 'aside');
  const prefixes = new Map<string, string>();
  const named = new Set<string>();
  for (const [at, part] of code.entries()) {
    if (isPrefixWord(code[at - 1])) {
      prefixes.set(part.text.slice(0, -1), code[at + 1]?.text.slice(1, -1) ?? '');
      continue;
    }
    const address = isPrefixWord(code[at - 2]) ? undefined : addressOf(part, prefixes);
    if (address !== undefined) {
      named.add(address);
    }
  }
  return named;
}

/** For each shape that has an address, every address that it names, in the nodes without one that it holds too. */
export function namedInShapes(shapes: readonly Quad[]): ReadonlyMap<string, ReadonlySet<string>> {
  const said = new Map<string, Quad[]>();
  for (const one of shapes) {
    said.set(one.subject.value, [...(said.get(one.subject.value) ?? []), one]);
  }
  const namedFrom = (start: string): ReadonlySet<string> => {
    const named = new Set<string>();
    // A set that grows while it is walked, so that each node is read once.
    const nodes = new Set([start]);
    for (const node of nodes) {
      for (const { predicate, object } of said.get(node) ?? []) {
        named.add(predicate.value);
        if (object.termType === 'NamedNode') {
          named.add(object.value);
        } else if (object.termType === 'BlankNode') {
          nodes.add(object.value);
        }
      }
    }
    return named;
  };
  const addresses = new Set(
    shapes.flatMap(({ subject }) => (subject.termType === 'NamedNode' ? [subject.value] : [])),
  );
  return new Map([...addresses].map((address) => [address, namedFrom(address)]));
}
