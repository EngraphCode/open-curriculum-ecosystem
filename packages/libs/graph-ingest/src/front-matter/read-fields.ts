/**
 * From the YAML of the front matter to its fields, by one walk of YAML's own
 * nodes. Everything that the JSON-LD processor would change or drop without a
 * word is refused here, where its key and its line are still known.
 *
 * YAML quotes the source in its own messages. None is passed on, because a
 * message is printed where the file itself may not be shown.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';
import { isAlias, isMap, isScalar, isSeq, LineCounter, parseDocument, type YAMLMap } from 'yaml';

import { keyFault } from './key-fault.js';
import type {
  FrontMatterField,
  FrontMatterMap,
  FrontMatterNode,
  FrontMatterScalar,
  PlanFault,
} from './types.js';

/** What the walk carries: where a line starts, the page's headings, and the faults so far. */
interface Walk {
  readonly lineOf: (offset: number) => number;
  readonly headings: ReadonlySet<string>;
  readonly faults: PlanFault[];
}

/** The field a value belongs to: its key and its line. */
interface Holder {
  readonly key: string;
  readonly line: number;
}

/**
 * Read the fields of the front matter, or every fault in them.
 *
 * @param yaml - the lines between the two marks
 * @param headings - every heading a page may have, none of which is a field
 */
export function readFields(
  yaml: string,
  headings: readonly string[],
): Result<FrontMatterMap, readonly PlanFault[]> {
  const lineCounter = new LineCounter();
  // The first line of the YAML is the second of the file.
  const lineOf = (offset: number): number => lineCounter.linePos(offset).line + 1;
  // A repeated key is found by the walk, which can name it.
  const document = parseDocument(yaml, { lineCounter, prettyErrors: false, uniqueKeys: false });
  const problem = document.errors[0] ?? document.warnings[0];
  if (problem !== undefined) {
    const message = `Line ${lineOf(problem.pos[0])}: the YAML cannot be read (${problem.code}).`;
    return err([{ name: 'bad-front-matter', message }]);
  }
  const { contents } = document;
  if (contents === null) {
    return err([{ name: 'no-front-matter', message: 'The front matter holds no field.' }]);
  }
  if (!isMap(contents)) {
    const message = 'The front matter must be fields, each a key and its value.';
    return err([{ name: 'bad-front-matter', message }]);
  }
  const walk: Walk = { lineOf, headings: new Set(headings), faults: [] };
  const fields = readMap(contents, walk);
  return walk.faults.length === 0 ? ok(fields) : err(walk.faults);
}

function readMap(map: YAMLMap, walk: Walk): FrontMatterMap {
  const seen = new Set<string>();
  const fields: FrontMatterField[] = [];
  for (const pair of map.items) {
    const holder = readKey(pair.key, walk);
    if (holder === undefined) {
      continue;
    }
    if (seen.has(holder.key)) {
      refuse(walk, 'bad-front-matter', holder, 'is typed twice');
    }
    seen.add(holder.key);
    const value = readNode(pair.value, holder, walk);
    if (value !== undefined) {
      fields.push({ ...holder, value });
    }
  }
  return { kind: 'map', fields };
}

function readKey(node: unknown, walk: Walk): Holder | undefined {
  const line = isScalar(node) && node.range ? walk.lineOf(node.range[0]) : undefined;
  const key = isScalar(node) ? (node.source ?? '') : '';
  if (line === undefined || key === '') {
    walk.faults.push({
      name: 'bad-front-matter',
      message: 'A key of the front matter must be a word, and one is empty or is a list or a map.',
    });
    return undefined;
  }
  const holder = { key, line };
  const fault = keyFault(key, walk.headings);
  if (fault !== undefined) {
    refuse(walk, fault.name, holder, fault.message);
    return undefined;
  }
  return holder;
}

function readNode(node: unknown, holder: Holder, walk: Walk): FrontMatterNode | undefined {
  if (isMap(node)) {
    return readMap(node, walk);
  }
  if (isSeq(node)) {
    const items = node.items.map((item) => readNode(item, holder, walk));
    return { kind: 'list', items: items.filter((item) => item !== undefined) };
  }
  if (isAlias(node)) {
    refuse(walk, 'bad-front-matter', holder, 'holds a YAML alias: write the value out');
    return undefined;
  }
  return readScalar(node, holder, walk);
}

function readScalar(node: unknown, holder: Holder, walk: Walk): FrontMatterNode | undefined {
  const value = isScalar(node) ? node.value : undefined;
  if (isLeftEmpty(value)) {
    refuse(walk, 'bad-value', holder, 'is left empty: give it a value, or leave the field out');
    return undefined;
  }
  if (typeof value === 'number' && !readsBackAsTyped(node, value)) {
    refuse(walk, 'bad-value', holder, 'does not read back as it was typed: put it in quotes');
    return undefined;
  }
  if (!isScalarValue(value)) {
    refuse(walk, 'bad-value', holder, 'is neither text, a number, true nor false');
    return undefined;
  }
  return { kind: 'scalar', value };
}

function isLeftEmpty(value: unknown): boolean {
  return value === null || (typeof value === 'string' && value.trim() === '');
}

function isScalarValue(value: unknown): value is FrontMatterScalar['value'] {
  return typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean';
}

/** A number that YAML reads another way, such as 007 or one of twenty digits, has lost something. */
function readsBackAsTyped(node: unknown, value: number): boolean {
  return isScalar(node) && node.source === String(value);
}

function refuse(walk: Walk, name: PlanFault['name'], holder: Holder, what: string): void {
  const message = `Line ${holder.line}: ${holder.key} ${what}.`;
  walk.faults.push({ name, message, key: holder.key });
}
