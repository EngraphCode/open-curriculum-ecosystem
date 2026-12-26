/**
 * What was left out of a plan of main, as statements of that plan. A field that could not be read is
 * not a field that was not there, and a rule has to be able to tell the two apart.
 *
 * @packageDocumentation
 */

import { literal, namedNode, quad } from '@oaknational/graph-core/data-factory';
import type { Quad } from '@oaknational/graph-core/term';
import type { FrontMatterGraph, LeftOutField } from '@oaknational/graph-ingest/front-matter';

import { fileOf } from './places.js';
import { PLAN } from './vocabulary.js';

/** The faults that change nothing of what the page is read as. */
const READ_AS_TYPED: ReadonlySet<string> = new Set(['raw-html', 'long-row', 'unclosed-block']);

/** Whether a fault left out nothing, since the page is read as it was typed. */
export const isReadAsTyped = ({ name }: LeftOutField): boolean => READ_AS_TYPED.has(name);

/** What is said of something left out that stands under no word of its own, such as a second front matter. */
const WITH_NO_WORD = 'something under no field';

function factOf(plan: Quad['subject'], { property, key, under = [] }: LeftOutField): Quad {
  if (property !== undefined) {
    return quad(plan, namedNode(`${PLAN}leftOut`), namedNode(property));
  }
  const words = key === undefined ? under : [...under, key];
  const said = words.length === 0 ? WITH_NO_WORD : words.join('.');
  return quad(plan, namedNode(`${PLAN}leftOutWord`), literal(said));
}

/** Say of each plan what was left out of it: the property where there is one, and else the word that was typed. */
export function leftOutFacts({
  quads,
  origins,
  leftOut,
}: Pick<FrontMatterGraph, 'quads' | 'origins' | 'leftOut'>): readonly Quad[] {
  const plans = new Map(
    quads
      .filter(({ predicate }) => predicate.value === `${PLAN}readFrom`)
      .flatMap(({ subject }) => {
        const origin = origins.get(subject.value);
        return origin === undefined ? [] : [[fileOf(origin), subject] as const];
      }),
  );
  return leftOut
    .filter((field) => !isReadAsTyped(field))
    .flatMap((field) => {
      const plan = plans.get(fileOf(field));
      return plan === undefined ? [] : [factOf(plan, field)];
    });
}
