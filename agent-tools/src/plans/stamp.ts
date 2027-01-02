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
import { isNode, type Pair } from 'yaml';

import type { PlanningOntology } from './build-graph.js';
import type { PlanWithEntries } from './entry-facts.js';
import { formsOf } from './forms.js';
import { loadPlans } from './load-plans.js';
import { marksOf, type Marks } from './marks.js';
import { edited, TO_BE_GIVEN, type Edit } from './stamp-edit.js';
import {
  fieldsUnder,
  headOf,
  pairOf,
  placeOf,
  textOf,
  toBeGiven,
  type Head,
} from './stamp-front-matter.js';
import { markIn, newId, versionOf, type Mint } from './uuid-v7.js';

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

/** Put a version in the place of the plan's own. */
function ownEdits(head: Head, version: string): readonly Edit[] {
  const place = placeOf(pairOf(head.fields, 'version'), head);
  return place === undefined
    ? afterId(pairOf(head.fields, 'id'), head, version)
    : [{ ...place, text: version }];
}

/** The type of a job card, which is another card once what may not change in it has, so that its id is made from that. */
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
  /** The mark for an id, for a job card whose id is not of what may not change in it. */
  readonly id: string | undefined;
  /** The mark for a version of its own, where the one that it has is not of this text. */
  readonly own: string | undefined;
  /** The mark for the version of what is agreed, for an agreement that asks for it. */
  readonly agreed: string;
}

function dueOf(head: Head, { text: ofText, agreement = ofText }: Marks): Due {
  const typed = (name: string): string => textOf(pairOf(head.fields, name));
  const isAnotherCard = typed('type') === CARD && markIn(typed('id')) !== agreement;
  return {
    id: isAnotherCard ? agreement : undefined,
    own: markIn(typed('version')) === ofText ? undefined : ofText,
    agreed: agreement,
  };
}

/** The front matter of a plan, and what the plan is to be given. */
interface Judged {
  readonly head: Head;
  readonly due: Due;
}

/**
 * Give a text the version of what is agreed, where an agreement asks for it, and a job card its id.
 * A version that an agreement already has says what was agreed to, and is left alone.
 */
function withAgreed(text: string, { head, due: { agreed, id } }: Judged, mint: Mint): string {
  const agreements = pairOf(head.fields, 'agreed')?.value;
  const places = isNode(agreements) ? toBeGiven(agreements, 'version', head) : [];
  const ofCard = id === undefined ? undefined : placeOf(pairOf(head.fields, 'id'), head);
  return edited(text, [
    ...places.map((place) => ({ ...place, text: versionOf(agreed, mint) })),
    ...(id === undefined || ofCard === undefined ? [] : [{ ...ofCard, text: versionOf(id, mint) }]),
  ]);
}

/** Give a text a version of its own, where the one that it has is not of this text. */
const withOwn = (text: string, { head, due: { own } }: Judged, mint: Mint): string =>
  own === undefined ? text : edited(text, ownEdits(head, versionOf(own, mint)));

/** Say of a file that its version has a form in which none can be put. */
const noPlaceForVersion = ({ repository, path }: PlanText): FrontMatterError => ({
  name: 'bad-value',
  repository,
  path,
  key: 'version',
  message: 'The version of the plan is no single value. Write `version: new` in its place.',
});

/** Read the page of one plan, and say what it is to be given. That of one in Turtle is judged here too, with what its file says beside it. */
export async function judge(
  plan: PlanWithEntries,
  ontology: PlanningOntology,
): Promise<Result<Judged, readonly FrontMatterError[]>> {
  const { repository, path, text } = plan;
  const read = await loadPlans([{ repository, path, text }], {
    ...formsOf(ontology),
    isPartOfSet: true,
  });
  if (!read.ok) {
    return read;
  }
  const [marks] = marksOf(read.value, ontology.markTerms, () => plan).values();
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
  const asked = withIds(plan.text, mint);
  const first = await judge({ ...plan, text: asked }, ontology);
  if (!first.ok) {
    return first;
  }
  // The version covers the agreement, so it is made from the text in which that has its own.
  const text = withAgreed(asked, first.value, mint);
  const judged = text === asked ? first : await judge({ ...plan, text }, ontology);
  return judged.ok ? ok(withOwn(text, judged.value, mint)) : judged;
}
