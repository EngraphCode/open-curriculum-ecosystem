/**
 * Who gains by a plan, when, and what they can then do, read from the entries under
 * `## Who gains`, as statements that a rule can ask for.
 *
 * Every line belongs to one entry, or is not read, and a line that is not read is said too. So a
 * rule can refuse all that stands beside the entries. An entry that lacks a part is still given,
 * without it.
 *
 * @packageDocumentation
 */

import { literal, namedNode, quad } from '@oaknational/graph-core/data-factory';
import type { NamedNode, Quad } from '@oaknational/graph-core/term';
import { showsWords, type PlanOrigin } from '@oaknational/graph-ingest/front-matter';

import { PLAN, RDF_TYPE } from './vocabulary.js';

type PartName = 'when' | 'value' | 'happened' | 'notYet';

/** Each part of an entry by its label, with its place in the order. The last place has one of two. */
const PARTS: ReadonlyMap<string, { readonly name: PartName; readonly place: number }> = new Map([
  ['When', { name: 'when', place: 1 }],
  ['Value', { name: 'value', place: 2 }],
  ['Happened', { name: 'happened', place: 3 }],
  ['Not yet', { name: 'notYet', place: 3 }],
]);

/** A bold line that opens an entry, with nothing after it. One that ends in a colon is a label, and names nobody. */
const WHO = /^- \*\*((?:(?!\*\*).)*)(?<!:)\*\*$/u;
const PART = /^ {2}- \*\*([^*:]+):\*\*(?: (.*))?$/u;
const RUNS_ON = /^ {4}(\S.*)$/u;
/** What opens a list, a heading, a quotation, a table or a block of code, and is no text that runs on. */
const OPENS_LIST = /^(?:[-*+]|\d+[.)]|#+)(?:\s|$)/u;
const OPENS_BLOCK = /^(?:>|\||```|~~~)/u;

interface GainPart {
  readonly name: PartName;
  readonly place: number;
  readonly texts: string[];
}

interface OpenGain {
  readonly who: string;
  readonly parts: GainPart[];
}

/** One entry, with each part as often as it stands there. */
interface Gain {
  readonly who: string;
  readonly parts: readonly { readonly name: PartName; readonly text: string }[];
}

interface ReadGains {
  readonly gains: readonly Gain[];
  /** Each line that belongs to no entry, as it was typed. */
  readonly notRead: readonly string[];
}

/** Read a line as a part of an entry, where none that comes after it stands there already. */
function partOf(line: string, gain: OpenGain): GainPart | undefined {
  const [, label = '', text = ''] = PART.exec(line) ?? [];
  const known = PARTS.get(label);
  const last = gain.parts.at(-1)?.place ?? 0;
  return known === undefined || known.place < last ? undefined : { ...known, texts: [text] };
}

/** Read a line as more of the text above it. */
function moreOf(line: string): string | undefined {
  const text = RUNS_ON.exec(line)?.[1];
  return text === undefined || OPENS_LIST.test(text) || OPENS_BLOCK.test(text) ? undefined : text;
}

/** What has been read so far. A text may run on in the part that is open, and a line that is not read closes it. */
interface Reading {
  readonly gains: OpenGain[];
  readonly notRead: string[];
  open: GainPart | undefined;
}

/** Take a line that starts something: an entry, a part of the last one, or nothing that is read. */
function takeStart(line: string, reading: Reading): void {
  const { gains, notRead } = reading;
  const who = WHO.exec(line)?.[1];
  const gain = gains.at(-1);
  reading.open = gain === undefined ? undefined : partOf(line, gain);
  if (who !== undefined) {
    gains.push({ who, parts: [] });
  } else if (reading.open === undefined) {
    notRead.push(line);
  } else {
    gain?.parts.push(reading.open);
  }
}

/** A text as it was typed, or empty where no reader sees a letter or a digit in it. */
const shownOf = (typed: string): string => (showsWords(typed) ? typed.trim() : '');

/** Read the text under `## Who gains`. */
export function readGains(section: string): ReadGains {
  const reading: Reading = { gains: [], notRead: [], open: undefined };
  const lines = section.split('\n').map((typed) => typed.trimEnd());
  for (const line of lines.filter((typed) => typed !== '')) {
    const more = moreOf(line);
    if (reading.open !== undefined && more !== undefined) {
      reading.open.texts.push(more);
    } else {
      takeStart(line, reading);
    }
  }
  return {
    gains: reading.gains.map(({ who, parts }) => ({
      who: shownOf(who),
      parts: parts.map(({ name, texts }) => ({ name, text: shownOf(texts.join(' ')) })),
    })),
    notRead: reading.notRead,
  };
}

const property = (name: string): NamedNode => namedNode(PLAN + name);

/** Say what one plan has under `## Who gains`. The address of an entry tells its plan and its place there. */
function factsOf({ subject, object }: Quad): readonly Quad[] {
  const { gains, notRead } = readGains(object.value);
  return [
    ...notRead.map((line) => quad(subject, property('gainNotRead'), literal(line))),
    ...gains.flatMap(({ who, parts }, index) => {
      const gain = namedNode(`${subject.value}/gain/${String(index + 1)}`);
      return [
        quad(subject, property('hasGain'), gain),
        quad(gain, namedNode(RDF_TYPE), property('Gain')),
        quad(gain, property('who'), literal(who)),
        ...parts.map(({ name, text }) => quad(gain, property(name), literal(text))),
      ];
    }),
  ];
}

/** The levels whose entries under `## Who gains` are read. In the others, the text there has no form yet. */
const LEVELS_WITH_GAINS: ReadonlySet<string> = new Set(
  ['DeliveryPlan', 'WorkPlan', 'JobCard'].map((level) => PLAN + level),
);

/** Say of each plan of these levels who gains, when and what, and each line there that says none of it. */
export function gainFacts(quads: readonly Quad[]): readonly Quad[] {
  const plans = new Set(
    quads
      .filter(
        ({ predicate, object }) =>
          predicate.value === RDF_TYPE && LEVELS_WITH_GAINS.has(object.value),
      )
      .map(({ subject }) => subject.value),
  );
  return quads
    .filter(
      ({ subject, predicate }) => predicate.value === `${PLAN}whoGains` && plans.has(subject.value),
    )
    .flatMap(factsOf);
}

/** The file of each entry, which is that of its plan, so that a fault in one is told with its file. */
export function gainOrigins(
  facts: readonly Quad[],
  origins: ReadonlyMap<string, PlanOrigin>,
): ReadonlyMap<string, PlanOrigin> {
  return new Map(
    facts.flatMap(({ subject, predicate, object }) => {
      const origin = origins.get(subject.value);
      return predicate.value === `${PLAN}hasGain` && origin !== undefined
        ? [[object.value, origin] as const]
        : [];
    }),
  );
}
