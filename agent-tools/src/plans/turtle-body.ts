/**
 * What stands under the front matter of a page, from the statements of a plan in Turtle.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';

import type { PageTerms } from './page-terms.js';
import { PLAN, XSD_STRING } from './vocabulary.js';

const TITLE = `${PLAN}title`;
/** The title as the page opens with it, which the loader gives apart from the field. */
export const PAGE_HEADING = `${PLAN}pageHeading`;
/** The text between the title and the first section, which has no heading of its own. */
export const SUMMARY = `${PLAN}summary`;

/** What stands under the front matter. */
export interface Body {
  readonly text: string;
  /** What went into it, by the property that the loader gives each block. */
  readonly blocks: ReadonlyMap<string, string>;
}

/** The Markdown of one block of the page, or nothing where the plan has none. */
function proseOf(own: readonly Quad[], property: string, faults: string[]): string | undefined {
  const stated = own.filter(({ predicate }) => predicate.value === property);
  const [first, ...more] = stated;
  if (first === undefined) {
    return undefined;
  }
  const { object } = first;
  if (more.length > 0 || object.termType !== 'Literal' || object.datatype.value !== XSD_STRING) {
    faults.push(
      `<${property}> is to be one text in Markdown, in no language and of no other type.`,
    );
    return undefined;
  }
  return object.value;
}

/** What stands under the front matter: the title, the summary, and each section under its heading. */
export function bodyOf(
  own: readonly Quad[],
  { headings }: Pick<PageTerms, 'headings'>,
  faults: string[],
): Body {
  const blocks = new Map<string, string>();
  const title = own.find(({ predicate }) => predicate.value === TITLE)?.object.value;
  if (title !== undefined) {
    blocks.set(PAGE_HEADING, title);
  }
  for (const property of [SUMMARY, ...headings.keys()]) {
    const text = proseOf(own, property, faults);
    if (text !== undefined) {
      blocks.set(property, text);
    }
  }
  const summary = blocks.get(SUMMARY);
  const sections = [...headings].flatMap(([property, heading]) => {
    const text = blocks.get(property);
    return text === undefined ? [] : [`## ${heading}`, text];
  });
  const text = [
    // A heading is one line, whatever the title is.
    ...(title === undefined ? [] : [`# ${title.replaceAll(/\s+/gu, ' ')}`]),
    ...(summary === undefined ? [] : [summary]),
    ...sections,
  ].join('\n\n');
  return { text, blocks };
}
