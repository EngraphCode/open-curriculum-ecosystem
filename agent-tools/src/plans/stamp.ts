/**
 * A plan's text with its ids and its versions put in.
 *
 * What is written is found in the parsed front matter, and put where YAML says that the value
 * stands, so a value in quotes and fields on one line are stamped as any other.
 *
 * @packageDocumentation
 */

import { marksOfFile, type FileMarks } from '@oaknational/graph-ingest/front-matter';
import {
  isMap,
  isNode,
  isScalar,
  parseDocument,
  visit,
  type Node,
  type Pair,
  type YAMLMap,
} from 'yaml';

import { markIn, newId, versionOf, type Mint } from './uuid-v7.js';

/** What an author writes in the place of an id or a version that the program is to give. */
const TO_BE_GIVEN = 'new';

/** A place in a text, and what is to stand there. */
interface Edit {
  readonly from: number;
  readonly to: number;
  readonly text: string;
}

const edited = (text: string, edits: readonly Edit[]): string =>
  edits
    .toSorted((a, b) => b.from - a.from)
    .reduce((now, { from, to, text: put }) => now.slice(0, from) + put + now.slice(to), text);

/** The front matter of a file as YAML reads it, and where in the file it starts. */
interface Head {
  readonly fields: YAMLMap;
  readonly start: number;
  readonly yaml: string;
}

const OPENING = /^---[^\S\r\n]*(?:\r\n?|\n)/u;
const CLOSING = /(?:^|\r\n?|\n)---[^\S\r\n]*(?=[\r\n]|$)/u;

/** Read the front matter, or nothing where there is none that can be stamped. */
function headOf(text: string): Head | undefined {
  const [opening] = OPENING.exec(text) ?? [];
  if (opening === undefined) {
    return undefined;
  }
  const rest = text.slice(opening.length);
  const end = CLOSING.exec(rest)?.index;
  if (end === undefined) {
    return undefined;
  }
  const yaml = rest.slice(0, end);
  const { contents, errors } = parseDocument(yaml, { uniqueKeys: false });
  return errors.length === 0 && isMap(contents)
    ? { fields: contents, start: opening.length, yaml }
    : undefined;
}

const isKey = ({ key }: Pair, name: string): boolean => isScalar(key) && key.value === name;

const pairOf = (fields: YAMLMap, name: string): Pair | undefined =>
  fields.items.find((pair) => isKey(pair, name));

const textOf = (pair: Pair | undefined): string =>
  isScalar(pair?.value) && typeof pair.value.value === 'string' ? pair.value.value : '';

/** Where the value of a field stands in the file, an empty one too. */
function placeOf(pair: Pair | undefined, { start }: Head): Omit<Edit, 'text'> | undefined {
  const range = isScalar(pair?.value) ? pair.value.range : undefined;
  return range ? { from: start + range[0], to: start + range[1] } : undefined;
}

/** A value in the front matter, and where it stands in the file. */
interface Placed {
  readonly value: string;
  readonly place: Omit<Edit, 'text'>;
}

/** Every field of a name under a node, however deep it stands. */
function fieldsUnder(node: Node, name: string, head: Head): readonly Placed[] {
  const found: Placed[] = [];
  visit(node, {
    Pair: (_key, pair) => {
      const place = isKey(pair, name) ? placeOf(pair, head) : undefined;
      if (place !== undefined) {
        found.push({ value: textOf(pair), place });
      }
    },
  });
  return found;
}

/** Where each field of a name under a node asks for a value to be given. */
const toBeGiven = (node: Node, name: string, head: Head): readonly Omit<Edit, 'text'>[] =>
  fieldsUnder(node, name, head)
    .filter(({ value }) => value === TO_BE_GIVEN)
    .map(({ place }) => place);

/** Put a new id in the place of each `id: new`. */
function withIds(text: string, mint: Mint): string {
  const head = headOf(text);
  return head === undefined
    ? text
    : edited(
        text,
        toBeGiven(head.fields, 'id', head).map((place) => ({ ...place, text: newId(mint) })),
      );
}

/** Ask for a new version in each agreement that has one, as where a plan is agreed to as it now stands. */
export function withAgreementOpen(text: string): string {
  const head = headOf(text);
  const agreements = head === undefined ? undefined : pairOf(head.fields, 'agreed')?.value;
  if (head === undefined || !isNode(agreements)) {
    return text;
  }
  const places = fieldsUnder(agreements, 'version', head).map(({ place }) => place);
  return edited(
    text,
    places.map((place) => ({ ...place, text: TO_BE_GIVEN })),
  );
}

/** Where a version goes that a plan does not have: on a line under its id, or beside it on one line. */
function afterId(id: Pair | undefined, head: Head, version: string): readonly Edit[] {
  const place = placeOf(id, head);
  if (place === undefined) {
    return [];
  }
  if (head.fields.flow === true) {
    return [{ from: place.to, to: place.to, text: `, version: ${version}` }];
  }
  const restOfLine = /^[^\r\n]*/u.exec(head.yaml.slice(place.to - head.start))?.[0] ?? '';
  const at = place.to + restOfLine.length;
  return [{ from: at, to: at, text: `\nversion: ${version}` }];
}

/** Put a version in the place of the plan's own, and of its id too where it is a job card. */
function ownEdits(head: Head, version: string, isCard: boolean): readonly Edit[] {
  const [own, id] = [pairOf(head.fields, 'version'), pairOf(head.fields, 'id')];
  const [ownPlace, idPlace] = [placeOf(own, head), isCard ? placeOf(id, head) : undefined];
  const isEmpty = ownPlace !== undefined && ownPlace.from === ownPlace.to;
  return [
    ...(ownPlace === undefined
      ? afterId(id, head, version)
      : [{ ...ownPlace, text: isEmpty ? ` ${version}` : version }]),
    ...(idPlace === undefined ? [] : [{ ...idPlace, text: version }]),
  ];
}

/** The type of a job card, which is another card once its text is another, so that its id is its version. */
const CARD = 'JobCard';
/** An agreement to a plan of this type is to its state too, which the mark of its whole text covers. */
const STRATEGIC = 'StrategicPlan';

/**
 * Give a text the versions that it lacks: its own, where the one that it has is not of this text,
 * and that of what is agreed, where an agreement asks for it. A version that an agreement already
 * has is his, and is left alone.
 */
function withVersions(text: string, { content, substance }: FileMarks, mint: Mint): string {
  const head = headOf(text);
  if (head === undefined) {
    return text;
  }
  const own = textOf(pairOf(head.fields, 'version'));
  const type = textOf(pairOf(head.fields, 'type'));
  const isCard = type === CARD;
  const agreed = type === STRATEGIC ? content : substance[0];
  const isOfThisText =
    markIn(own) === content && (!isCard || textOf(pairOf(head.fields, 'id')) === own);
  const agreements = pairOf(head.fields, 'agreed')?.value;
  const places = isNode(agreements) ? toBeGiven(agreements, 'version', head) : [];
  return edited(text, [
    ...places.map((place) => ({ ...place, text: versionOf(agreed, mint) })),
    ...(isOfThisText ? [] : ownEdits(head, versionOf(content, mint), isCard)),
  ]);
}

/**
 * Put an id in the place of each `id: new`, and the version of what is agreed in the place of
 * `version: new` in an agreement, and give the text a new version where the one that it
 * has is not of this text. A text that has its version comes back as it was, and so does one whose
 * front matter is not there or cannot be read.
 */
export function stamp(text: string, mint: Mint): string {
  const withEach = withIds(text, mint);
  const marks = marksOfFile(withEach);
  return marks === undefined ? text : withVersions(withEach, marks, mint);
}
