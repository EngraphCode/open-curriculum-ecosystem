/**
 * The Turtle of one plan while it is written: what is said of each thing so far.
 *
 * @packageDocumentation
 */

import { createHash } from 'node:crypto';

import type { PageTerms } from '../../page-terms.js';
import { cutProse } from './cut-prose.js';
import { PREFIXES, typed } from './turtle-names.js';

/** What a page is converted by. */
export interface Converting {
  readonly terms: PageTerms;
  /** The properties that hold prose. */
  readonly prose: ReadonlySet<string>;
}

/** A plan that is being written. */
export interface Writing extends Converting {
  /** The id of the plan. */
  readonly plan: string;
  /** What is said of each thing, in the order in which each is first met. */
  readonly said: Map<string, string[]>;
  /** What the page says and the Turtle does not, or says in another way. */
  readonly lost: Set<string>;
  /** How many parts had no id. */
  blanks: number;
}

/** Say something of a thing. With no value, the thing only has its place among the others. */
export function say(
  { said }: Writing,
  subject: string,
  property: string,
  values: readonly string[],
): void {
  const lines = said.get(subject) ?? [];
  said.set(subject, lines);
  if (values.length > 0) {
    lines.push(`  ${property} ${values.join(',\n    ')}`);
  }
}

/** How each id that is made here begins: with the time at which the ids of the base set say that they were made. */
const MADE = '01a2b000-0000-7';

/** The address of an entry or of a gain: an id made from what it is, and so the same in each run. */
export function addressOf(key: readonly string[]): string {
  const digest = createHash('sha256').update(JSON.stringify(key)).digest('hex');
  return `:${MADE}${digest.slice(0, 3)}-8${digest.slice(3, 6)}-${digest.slice(6, 18)}`;
}

/** Say the text of a field of prose in entries. */
export function sayProse(writing: Writing, holder: string, property: string, text: string): void {
  for (const [index, { before, text: words, after }] of cutProse(text).entries()) {
    const place = String(index + 1);
    const entry = addressOf([writing.plan, holder, property, place]);
    say(writing, entry, 'a', ['p:Entry']);
    say(writing, entry, 'p:entryOf', [holder]);
    say(writing, entry, 'p:ofField', [typed(property)]);
    say(writing, entry, 'p:place', [place]);
    say(writing, entry, 'p:layoutBefore', before === '' ? [] : [JSON.stringify(before)]);
    say(writing, entry, 'p:text', [JSON.stringify(words)]);
    say(writing, entry, 'p:layoutAfter', after === '' ? [] : [JSON.stringify(after)]);
  }
}

/** The file, one sentence for each thing. */
export const turtleOf = ({ said }: Writing): string =>
  [
    PREFIXES,
    ...[...said].flatMap(([subject, lines]) =>
      lines.length === 0 ? [] : [`${subject}\n${lines.join(' ;\n')} .\n`],
    ),
  ].join('\n');
