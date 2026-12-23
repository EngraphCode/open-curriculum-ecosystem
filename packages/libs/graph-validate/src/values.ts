/**
 * Puts values into a query.
 */

import type { Literal, NamedNode } from '@oaknational/graph-core/term';
import { err, ok, type Result } from '@oaknational/result';

import { engineFailure } from './engine-failure.js';
import { toEngineTerm } from './open-graph.js';
import { PLACE, type QueryPart } from './query-text.js';
import { isPlainTerm } from './terms.js';
import type { GraphError } from './types.js';

/**
 * The values for a query, by the name each has in it: `now` is what
 * `<urn:value:now>` stands for.
 *
 * `select` refuses a value that its query does not ask for, since the name of one
 * of the two is misspelt. `check` hands the same values to all its rule queries,
 * and any of them may leave a value out.
 */
export type QueryValues = Readonly<Record<string, NamedNode | Literal>>;

/** The names of the values that a query asks for. */
export function namesOfValues(parts: readonly QueryPart[]): ReadonlySet<string> {
  return new Set(
    parts
      .filter(({ kind, text }) => kind === 'address' && text.startsWith(PLACE))
      .map(({ text }) => text.slice(PLACE.length, -1)),
  );
}

/** Refuse values that none of the names asks for. */
export function refuseUnused(
  values: QueryValues,
  names: ReadonlySet<string>,
): GraphError | undefined {
  for (const name in values) {
    if (!names.has(name)) {
      return {
        name: 'unused-value',
        message: `The value "${name}" is given, and nothing asks for ${PLACE}${name}>.`,
      };
    }
  }
  return undefined;
}

/** Write a value as SPARQL has it. */
function writeValue(name: string, values: QueryValues): Result<string, GraphError> {
  const value = Object.hasOwn(values, name) ? values[name] : undefined;
  if (value === undefined) {
    return err({
      name: 'unbound-value',
      message: `The query asks for ${PLACE}${name}>, and no value "${name}" is given.`,
    });
  }
  try {
    if (!isPlainTerm(value)) {
      return err({ name: 'bad-term', message: `The value "${name}" has a base direction.` });
    }
    return ok(toEngineTerm(value).toString());
  } catch (error) {
    return err(engineFailure(error, `The value "${name}" cannot be written`, 'bad-term'));
  }
}

/**
 * Put each value in the places that name it, and return the query's text.
 *
 * The parts were read before any value went in, so a value that holds the name
 * of another is never read again.
 */
export function putValues(
  parts: readonly QueryPart[],
  values: QueryValues,
): Result<string, GraphError> {
  const written = new Map<string, string>();
  for (const name of namesOfValues(parts)) {
    const value = writeValue(name, values);
    if (!value.ok) {
      return value;
    }
    written.set(`${PLACE}${name}>`, value.value);
  }
  const texts = parts.map(({ kind, text }) => {
    const value = kind === 'address' ? written.get(text) : undefined;
    return value === undefined ? text : ` ${value} `;
  });
  return ok(texts.join(''));
}
