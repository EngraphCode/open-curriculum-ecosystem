/**
 * From the YAML of the front matter to its fields, by one walk of YAML's own
 * nodes. Everything that the JSON-LD processor would change or drop without a
 * word is refused here, where its key and its line are still known.
 *
 * YAML quotes whole lines of the source in its own messages. None is passed on,
 * because a message is printed where the file itself may not be shown.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';
import {
  isMap,
  isNode,
  isScalar,
  isSeq,
  LineCounter,
  parseDocument,
  type YAMLError,
  type YAMLMap,
} from 'yaml';

import { keyFault, type KeyFault } from './key-fault.js';
import { saysSomething } from './says-something.js';
import type {
  FrontMatterField,
  FrontMatterMap,
  FrontMatterNode,
  FrontMatterScalar,
  PlanFault,
} from './types.js';
import { HASH_TEXT_LOST, hashTextsIn, isHashText, lossIn, markBefore } from './yaml-losses.js';

const QUOTES_HELP =
  'A text goes in quotes when it holds a colon and a space, or starts with a quote, a bracket or a mark such as @, * or a backtick.';
/** The faults of YAML that quotes do not mend. */
const INDENT_FAULTS: ReadonlySet<string> = new Set(['TAB_AS_INDENT', 'BAD_INDENT']);
/** What YAML calls a second set of fields. */
const SECOND_FIELDS = 'MULTIPLE_DOCS';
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
}

/** What a fault is laid on: a key, and the line of the key or of its value. */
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
    const message = unreadable(problem, yaml, lineOf);
    return err([{ name: 'bad-front-matter', message, cause: problem }]);
  }
  const root = rootMap(document.contents, lineOf);
  if (!root.ok) {
    return root;
  }
  const walk: Walk = { yaml, lineOf, headings: new Set(headings), keys: [], faults: [] };
  const fields = readMap(root.value, walk, false);
  refuseHashTexts(walk);
  return walk.faults.length === 0 ? ok(fields) : err(walk.faults);
}

/** The fields of the file, where they are written as fields. */
function rootMap(contents: unknown, lineOf: Walk['lineOf']): Result<YAMLMap, readonly PlanFault[]> {
  if (contents === null) {
    return err([{ name: 'no-front-matter', message: 'The front matter holds no field.' }]);
  }
  if (!isMap(contents)) {
    const message = 'The front matter must be fields, each a key and its value.';
    return err([{ name: 'bad-front-matter', message }]);
  }
  if (contents.flow === true) {
    const line = lineOf(contents.range?.[0] ?? 0);
    const message = `Line ${line}: the front matter opens with a curly bracket. Write each field on a line of its own, with no brackets round them.`;
    return err([{ name: 'bad-front-matter', message }]);
  }
  return ok(contents);
}

/** Say where YAML cannot be read, and how to mend it. */
function unreadable({ code, pos }: YAMLError, yaml: string, lineOf: Walk['lineOf']): string {
  if (code === SECOND_FIELDS) {
    const line = lineOf(markBefore(yaml, pos[0]) ?? pos[0]);
    return `Line ${line}: a line that starts with three dots or three dashes ends the fields here, and those after it would be lost. Take that line out, so that all the fields stand together.`;
  }
  const help = INDENT_FAULTS.has(code) ? '' : ` ${QUOTES_HELP}`;
  return `Line ${lineOf(pos[0])}: the YAML cannot be read (${code}).${help}`;
}

/** Lay each comment that reads as text on the last key before it, whose value it may belong to. */
function refuseHashTexts(walk: Walk): void {
  for (const line of hashTextsIn(walk.yaml).map(walk.lineOf)) {
    const holder = walk.keys.findLast((key) => key.line <= line);
    if (holder === undefined) {
      const message = `Line ${line}: the front matter ${HASH_TEXT_LOST}.`;
      walk.faults.push({ name: 'bad-value', message });
    } else {
      refuse(walk, 'bad-value', { key: holder.key, line }, HASH_TEXT_LOST);
    }
  }
}

/** What only a whole file says of itself: the program works out what each part of it is. */
const OF_THE_FILE = 'type';

function readMap(map: YAMLMap, walk: Walk, isPart: boolean): FrontMatterMap {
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
    if (isPart && holder.key === OF_THE_FILE) {
      refuse(walk, 'program-key', holder, 'belongs to the file alone: leave it out here');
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
  const holder = holderOf(node, walk);
  if (holder === undefined) {
    walk.faults.push({
      name: 'bad-front-matter',
      message: 'A key of the front matter must be a word, and one is empty or is a list or a map.',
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
function holderOf(node: unknown, walk: Walk): Holder | undefined {
  if (!isScalar(node) || !node.range || !node.source) {
    return undefined;
  }
  return { key: node.source, line: walk.lineOf(node.range[0]) };
}

function lossFault(node: unknown, walk: Walk): KeyFault | undefined {
  const message = lossIn(node, walk.yaml);
  return message === undefined ? undefined : { name: 'bad-value', message };
}

/** Read the value of a field, or an item of its list. */
function readNode(node: unknown, field: Holder, walk: Walk): FrontMatterNode | undefined {
  const line = isNode(node) && node.range ? walk.lineOf(node.range[0]) : field.line;
  const holder = { key: field.key, line };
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
    return readMap(node, walk, true);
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

function refuse(walk: Walk, name: PlanFault['name'], holder: Holder, what: string): void {
  const message = `Line ${holder.line}: ${holder.key} ${what}.`;
  walk.faults.push({ name, message, key: holder.key });
}
