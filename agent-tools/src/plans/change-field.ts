/**
 * One change to one field of a YAML text, with every other character left as it was.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';
import { isMap, parseDocument } from 'yaml';

import { findSpot, spanOf, valueAt, type Span, type Spot } from './yaml-spans.js';

const NOT_THERE = 'is not there';

/** Put words in the place of a span. YAML needs white space before most values. */
function put(yaml: string, span: Span | undefined, words: string): Result<string, string> {
  if (span === undefined) {
    return err(NOT_THERE);
  }
  const before = yaml.slice(0, span.start);
  const space = words === '' || /(?:^|[ [{])$/u.test(before) ? '' : ' ';
  return ok(`${before}${space}${words}${yaml.slice(span.end)}`);
}

function find(yaml: string, path: string): Spot | undefined {
  return findSpot(parseDocument(yaml).contents, path.split('.'));
}

/** What to cut for one of several items, with what parts it from its neighbour. */
function cutFor(spans: readonly (Span | undefined)[], index: number): Span | undefined {
  const own = spans[index];
  const next = spans[index + 1];
  const last = spans[index - 1];
  if (own === undefined) {
    return undefined;
  }
  if (next !== undefined) {
    return { start: own.start, end: next.start };
  }
  return last === undefined ? undefined : { start: last.end, end: own.end };
}

/**
 * Take out a field, or a member of a list, by its path. The only one of a part
 * leaves `{}`, and the only one of a list `[]`. An error says why, after the path.
 */
export function removeField(yaml: string, path: string): Result<string, string> {
  const spot = find(yaml, path);
  if (spot === undefined || spot.index === -1) {
    return err(NOT_THERE);
  }
  const { holder, index } = spot;
  const spans = holder.items.map((item) => spanOf(item, yaml));
  if (spans.length > 1) {
    return put(yaml, cutFor(spans, index), '');
  }
  return put(yaml, spanOf(holder, yaml), isMap(holder) ? '{}' : '[]');
}

/** Write a new field before the first of its map, which keeps its indent. */
function addField(yaml: string, holder: Spot['holder'], field: string): Result<string, string> {
  const first = spanOf(holder.items[0], yaml);
  if (first === undefined) {
    return put(yaml, spanOf(holder, yaml), `{${field}}`);
  }
  const indent = first.start - (yaml.lastIndexOf('\n', first.start - 1) + 1);
  const between = holder.flow === true ? ', ' : `\n${' '.repeat(indent)}`;
  return ok(`${yaml.slice(0, first.start)}${field}${between}${yaml.slice(first.start)}`);
}

/**
 * Give a field, or a member of a list, another value, by its path. A field that
 * is not there is added, where what would hold it is.
 *
 * @param value - Any value of JSON, which YAML reads as it is.
 */
export function setField(yaml: string, path: string, value: unknown): Result<string, string> {
  const spot = find(yaml, path);
  const words = JSON.stringify(value);
  if (spot !== undefined && spot.index !== -1) {
    return put(yaml, spanOf(valueAt(spot), yaml), words);
  }
  if (spot === undefined || !isMap(spot.holder)) {
    return err(`${NOT_THERE}, and only a field can be added, to a part that is there`);
  }
  const key = path.slice(path.lastIndexOf('.') + 1);
  return addField(yaml, spot.holder, `${JSON.stringify(key)}: ${words}`);
}
