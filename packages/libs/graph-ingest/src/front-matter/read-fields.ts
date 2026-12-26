/**
 * From the YAML of the front matter to its fields, by one walk of YAML's own
 * nodes. Everything that the JSON-LD processor would change or drop without a
 * word is refused here, where its key and its line are still known.
 *
 * @packageDocumentation
 */

import { ok, type Result } from '@oaknational/result';
import { isMap, isNode, isScalar, isSeq, type YAMLMap } from 'yaml';

import { keyFault, type KeyFault } from './key-fault.js';
import { leaveOut } from './leave-out.js';
import { readRoot } from './read-root.js';
import { saysSomething } from './says-something.js';
import type {
  FrontMatterField,
  FrontMatterMap,
  FrontMatterNode,
  FrontMatterScalar,
  PlanFault,
} from './types.js';
import { HASH_TEXT_LOST, hashTextsIn, isHashText, lossIn } from './yaml-losses.js';

const IN_BRACKETS =
  'opens with a curly bracket: write each field on a line of its own, indented under its key, or put the value in quotes if it is text';
const UNSEEN_TEXT =
  'holds no letter and no digit that a reader can see: write it in words, or leave the field out';

/** What the walk carries: the source, its lines, the page's headings, and the faults so far. */
interface Walk {
  readonly yaml: string;
  readonly lineOf: (offset: number) => number;
  readonly headings: ReadonlySet<string>;
  /** Every key, in the order of the file. */
  readonly keys: Holder[];
  readonly faults: PlanFault[];
  /** Each field that was read, and does not hold what its author typed. */
  readonly untrue: Holder[];
  /** The faults of a field that is typed twice, which YAML gives no meaning. */
  readonly twice: PlanFault[];
}

/** The fields, without those that have a fault, and every fault. */
export interface ReadFields {
  readonly fields: FrontMatterMap;
  readonly faults: readonly PlanFault[];
  /** Those of the faults that leave it open what the file says. */
  readonly unreadable: readonly PlanFault[];
}

/** What a fault is laid on: a key, and the line of the key or of its value. */
interface Holder {
  readonly key: string;
  readonly line: number;
  /** The fields that the key stands in, the outermost first. */
  readonly under: readonly string[];
}

/**
 * Read the fields of the front matter with every fault in them, or say why there are none to read.
 *
 * @param yaml - the lines between the two marks
 * @param headings - every heading a page may have, none of which is a field
 */
export function readFields(
  yaml: string,
  headings: readonly string[],
): Result<ReadFields, readonly PlanFault[]> {
  const document = readRoot(yaml);
  if (!document.ok) {
    return document;
  }
  const { root, lineOf } = document.value;
  const walk: Walk = {
    yaml,
    lineOf,
    headings: new Set(headings),
    keys: [],
    faults: [],
    untrue: [],
    twice: [],
  };
  const fields = readMap(root, walk, []);
  refuseHashTexts(walk);
  const { faults, untrue, twice } = walk;
  const isUntrue = ({ key, line }: Pick<Holder, 'key' | 'line'>): boolean =>
    untrue.some((holder) => holder.key === key && holder.line === line);
  return ok({ fields: leaveOut(fields, { field: isUntrue }), faults, unreadable: twice });
}

/** Lay each comment that reads as text on the last key before it, whose value it may belong to. */
function refuseHashTexts(walk: Walk): void {
  for (const line of hashTextsIn(walk.yaml).map(walk.lineOf)) {
    const holder = walk.keys.findLast((key) => key.line <= line);
    if (holder === undefined) {
      const message = `Line ${line}: the front matter ${HASH_TEXT_LOST}.`;
      walk.faults.push({ name: 'bad-value', message });
    } else {
      walk.untrue.push(holder);
      refuse(walk, 'bad-value', { ...holder, line }, HASH_TEXT_LOST);
    }
  }
}

/** What only a whole file says of itself: the program works out what each part of it is. */
const OF_THE_FILE = 'type';

function readMap(map: YAMLMap, walk: Walk, under: readonly string[]): FrontMatterMap {
  const seen = new Set<string>();
  const fields: FrontMatterField[] = [];
  for (const pair of map.items) {
    const holder = readKey(pair.key, walk, under);
    if (holder === undefined) {
      continue;
    }
    if (seen.has(holder.key)) {
      walk.twice.push(refuse(walk, 'bad-front-matter', holder, 'is typed twice'));
    }
    if (under.length > 0 && holder.key === OF_THE_FILE) {
      walk.untrue.push(holder);
      refuse(walk, 'program-key', holder, 'belongs to the file alone: leave it out here');
    }
    seen.add(holder.key);
    const value = readNode(pair.value, holder, walk);
    if (value !== undefined) {
      fields.push({ key: holder.key, line: holder.line, value });
    }
  }
  return { kind: 'map', fields };
}

function readKey(node: unknown, walk: Walk, under: readonly string[]): Holder | undefined {
  const holder = holderOf(node, walk, under);
  if (holder === undefined) {
    walk.faults.push({
      name: 'bad-front-matter',
      message: 'A key of the front matter must be a word, and one is empty or is a list or a map.',
      ...(under.length > 0 && { under }),
    });
    return undefined;
  }
  walk.keys.push(holder);
  const fault = keyFault(holder.key, walk.headings) ?? lossFault(node, walk);
  if (fault !== undefined) {
    refuse(walk, fault.name, holder, fault.message);
    return undefined;
  }
  return holder;
}

/** A key as it was typed, or nothing where it is no word. */
function holderOf(node: unknown, walk: Walk, under: readonly string[]): Holder | undefined {
  if (!isScalar(node) || !node.range || !node.source) {
    return undefined;
  }
  return { key: node.source, line: walk.lineOf(node.range[0]), under };
}

function lossFault(node: unknown, walk: Walk): KeyFault | undefined {
  const message = lossIn(node, walk.yaml);
  return message === undefined ? undefined : { name: 'bad-value', message };
}

/** Read the value of a field, or an item of its list. */
function readNode(node: unknown, field: Holder, walk: Walk): FrontMatterNode | undefined {
  const line = isNode(node) && node.range ? walk.lineOf(node.range[0]) : field.line;
  const holder = { ...field, line };
  const loss = lossFault(node, walk);
  if (loss !== undefined) {
    refuse(walk, loss.name, holder, loss.message);
    return undefined;
  }
  if (isMap(node)) {
    if (node.flow === true) {
      refuse(walk, 'bad-front-matter', holder, IN_BRACKETS);
      return undefined;
    }
    return readMap(node, walk, [...field.under, field.key]);
  }
  if (isSeq(node)) {
    const items = node.items.map((item) => readNode(item, holder, walk));
    return { kind: 'list', line, items: items.filter((item) => item !== undefined) };
  }
  return readScalar(node, holder, walk);
}

function readScalar(node: unknown, holder: Holder, walk: Walk): FrontMatterNode | undefined {
  const value = isScalar(node) ? node.value : undefined;
  if (isLeftEmpty(value)) {
    if (!isScalar(node) || !isHashText(node)) {
      refuse(walk, 'bad-value', holder, emptiness(node));
    }
    return undefined;
  }
  if (!isScalarValue(value)) {
    refuse(walk, 'bad-value', holder, 'is neither text, a number, true nor false');
    return undefined;
  }
  if (typeof value === 'string' && !saysSomething(value)) {
    refuse(walk, 'bad-value', holder, UNSEEN_TEXT);
    return undefined;
  }
  return { kind: 'scalar', line: holder.line, value };
}

/** An author who typed `null` or `~` is not told that nothing is there. */
function emptiness(node: unknown): string {
  const typed = isScalar(node) && node.value === null ? node.source : undefined;
  return typed
    ? `has no value, since ${typed} is written there: give it a value, or leave the field out`
    : 'is left empty: give it a value, or leave the field out';
}

function isLeftEmpty(value: unknown): boolean {
  return value === null || (typeof value === 'string' && value.trim() === '');
}

function isScalarValue(value: unknown): value is FrontMatterScalar['value'] {
  return typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean';
}

function refuse(walk: Walk, name: PlanFault['name'], holder: Holder, what: string): PlanFault {
  const message = `Line ${holder.line}: ${holder.key} ${what}.`;
  const { key, under } = holder;
  const fault = { name, message, key, ...(under.length > 0 && { under }) };
  walk.faults.push(fault);
  return fault;
}
