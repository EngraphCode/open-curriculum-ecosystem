/**
 * What stands under the front matter of a page, from the statements of a plan in Turtle.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';

import type { PageTerms } from './page-terms.js';
import { PLAN, XSD_STRING } from './vocabulary.js';

const TITLE = `${PLAN}title`;
/** The text between the title and the first section, which has no heading of its own. */
export const SUMMARY = `${PLAN}summary`;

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
): string {
  const title = own.find(({ predicate }) => predicate.value === TITLE)?.object.value;
  if (title !== undefined && /[\n\r]/u.test(title)) {
    faults.push(`<${TITLE}> is to be one line, since it is the heading of the page.`);
  }
  const summary = proseOf(own, SUMMARY, faults);
  const sections = [...headings].flatMap(([property, heading]) => {
    const text = proseOf(own, property, faults);
    return text === undefined ? [] : [`## ${heading}`, text];
  });
  return [
    ...(title === undefined ? [] : [`# ${title}`]),
    ...(summary === undefined ? [] : [summary]),
    ...sections,
  ].join('\n\n');
}
