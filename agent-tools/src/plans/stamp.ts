/**
 * A plan's text with its ids and its versions put in.
 *
 * What is written is found in the parsed front matter, and put where YAML says that the value
 * stands, so a value in quotes and fields on one line are stamped as any other.
 *
 * @packageDocumentation
 */

import type { FrontMatterError, PlanText } from '@oaknational/graph-ingest/front-matter';
import { err, ok, type Result } from '@oaknational/result';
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

import type { PlanningOntology } from './build-graph.js';
import { formsOf } from './forms.js';
import { loadPlans } from './load-plans.js';
import { marksOf, type Marks } from './marks.js';
import { edited, TO_BE_GIVEN, type Edit } from './stamp-edit.js';
import { markIn, newId, versionOf, type Mint } from './uuid-v7.js';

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

/** Where the value of a field stands in the file, an empty one too. Quotes around it are no part of it. */
function placeOf(pair: Pair | undefined, { start }: Head): Omit<Edit, 'text'> | undefined {
  const value = isScalar(pair?.value) ? pair.value : undefined;
  if (!value?.range) {
    return undefined;
  }
  const quote = value.type === 'QUOTE_DOUBLE' || value.type === 'QUOTE_SINGLE' ? 1 : 0;
  return { from: start + value.range[0] + quote, to: start + value.range[1] - quote };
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

/** Put a new id in the place of each `id: new`, and ask for a version where the plan's own is left empty. */
function withIds(text: string, mint: Mint): string {
  const head = headOf(text);
  if (head === undefined) {
    return text;
  }
  const own = placeOf(pairOf(head.fields, 'version'), head);
  return edited(text, [
    ...toBeGiven(head.fields, 'id', head).map((place) => ({ ...place, text: newId(mint) })),
    ...(own !== undefined && own.from === own.to ? [{ ...own, text: ` ${TO_BE_GIVEN}` }] : []),
  ]);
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
  return [
    ...(ownPlace === undefined ? afterId(id, head, version) : [{ ...ownPlace, text: version }]),
    ...(idPlace === undefined ? [] : [{ ...idPlace, text: version }]),
  ];
}

/** The type of a job card, which is another card once its text is another, so that its id is its version. */
const CARD = 'JobCard';

/** The front matter that a version can be put into, or nothing where the plan's own is no single value. */
function headForVersion(text: string): Head | undefined {
  const head = headOf(text);
  const own = head === undefined ? undefined : pairOf(head.fields, 'version');
  return head !== undefined && own !== undefined && placeOf(own, head) === undefined
    ? undefined
    : head;
}

/** What a plan is to be given, by its text. */
export interface Due {
  readonly isCard: boolean;
  /** The mark for a version of its own, where the one that it has is not of this text. */
  readonly own: string | undefined;
  /** The mark for the version of what is agreed, for an agreement that asks for it. */
  readonly agreed: string;
}

function dueOf(head: Head, { text: ofText, agreement = ofText }: Marks): Due {
  const typed = (name: string): string => textOf(pairOf(head.fields, name));
  const own = typed('version');
  const isCard = typed('type') === CARD;
  const isOfThisText = markIn(own) === ofText && (!isCard || typed('id') === own);
  return { isCard, own: isOfThisText ? undefined : ofText, agreed: agreement };
}

/**
 * Give a text the versions that it lacks: its own, where the one that it has is not of this text,
 * and that of what is agreed, where an agreement asks for it. A version that an agreement already
 * has says what was agreed to, and is left alone.
 */
function withVersions(text: string, head: Head, { isCard, own, agreed }: Due, mint: Mint): string {
  const agreements = pairOf(head.fields, 'agreed')?.value;
  const places = isNode(agreements) ? toBeGiven(agreements, 'version', head) : [];
  return edited(text, [
    ...places.map((place) => ({ ...place, text: versionOf(agreed, mint) })),
    ...(own === undefined ? [] : ownEdits(head, versionOf(own, mint), isCard)),
  ]);
}

/** Say of a file that its version has a form in which none can be put. */
const noPlaceForVersion = ({ repository, path }: PlanText): FrontMatterError => ({
  name: 'bad-value',
  repository,
  path,
  key: 'version',
  message: 'The version of the plan is no single value. Write `version: new` in its place.',
});

/** Read the page of one plan, and say what it is to be given. That of one in Turtle is judged here too. */
export async function judge(
  plan: PlanText,
  ontology: PlanningOntology,
): Promise<Result<{ readonly head: Head; readonly due: Due }, readonly FrontMatterError[]>> {
  const { repository, path, text } = plan;
  const read = await loadPlans([{ repository, path, text }], {
    ...formsOf(ontology),
    isPartOfSet: true,
  });
  if (!read.ok) {
    return read;
  }
  const [marks] = marksOf(read.value, ontology.markTerms).values();
  const head = headForVersion(text);
  return marks === undefined || head === undefined
    ? err([noPlaceForVersion(plan)])
    : ok({ head, due: dueOf(head, marks) });
}

/**
 * Put an id in the place of each `id: new`, and the version of what is agreed in the place of
 * `version: new` in an agreement, and give the text a new version where the one that it
 * has is not of this text. A text that has its version comes back as it was.
 *
 * A file that the check could not read is given no version, and its faults come back in place of
 * its text. A link to another plan is no matter of the stamp, which reads one file by itself.
 */
export async function stamp(
  plan: PlanText,
  mint: Mint,
  ontology: PlanningOntology,
): Promise<Result<string, readonly FrontMatterError[]>> {
  const text = withIds(plan.text, mint);
  const judged = await judge({ ...plan, text }, ontology);
  return judged.ok ? ok(withVersions(text, judged.value.head, judged.value.due, mint)) : judged;
}
