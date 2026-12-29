/**
 * Whether the page of a plan in Turtle is read as the Turtle says it. One word of a page can stand
 * for two properties, by where it stands, and a heading in a block of prose begins a section. So the
 * page is loaded, and what the loader gives is held against every statement of the file.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';
import { loadFrontMatter } from '@oaknational/graph-ingest/front-matter';

import { formsOf } from './forms.js';
import type { PageTerms } from './page-terms.js';
import { SUMMARY } from './turtle-body.js';
import { givesPlace, PLACE } from './turtle-order.js';
import { OF_THE_FILE, PLAN, XSD_INTEGER } from './vocabulary.js';

/** What the loader works out of a page. Where the file states one, the loader refuses it. */
const WORKED_OUT: ReadonlySet<string> = new Set([...OF_THE_FILE, `${PLAN}pageHeading`]);

/** How many differences are told, and how much of a text. */
const TOLD = 3;
const SHOWN = 60;

const CURE =
  'A page has one word for some two properties, and what it stands for depends on what it is said of: look at whether each property belongs there. Take out of the prose each heading of the first or second level and each comment, and give each section by its own property.';

/** A statement as a person is told it, and by what it is the same as another. */
function told({ subject, predicate, object }: Quad, text: string): readonly [string, string] {
  const type = object.termType === 'Literal' ? object.datatype.value : object.termType;
  // A whole number is the same with a sign or a nought before it.
  const value = type === XSD_INTEGER ? String(Number(text)) : text;
  const shown =
    object.termType === 'Literal' ? JSON.stringify(value.slice(0, SHOWN)) : `<${value}>`;
  return [
    JSON.stringify([subject.value, predicate.value, type, value]),
    `<${predicate.value}> ${shown} of <${subject.value}>`,
  ];
}

/** Each statement that is compared. */
function statementsIn(
  quads: readonly Quad[],
  { headings, holding }: PageTerms,
): ReadonlyMap<string, string> {
  // The page gives the place of such a part by its order alone.
  const inOrder = new Set(
    quads
      .filter(({ predicate: { value } }) => holding.has(value) && !givesPlace(value))
      .map(({ object }) => object.value),
  );
  return new Map(
    quads
      .filter(
        ({ subject, predicate: { value } }) =>
          !WORKED_OUT.has(value) && !(value === PLACE && inOrder.has(subject.value)),
      )
      .flatMap((one) => {
        const { value } = one.object;
        if (one.predicate.value !== SUMMARY && !headings.has(one.predicate.value)) {
          return [told(one, value)];
        }
        // Of prose, the loader keeps neither the space round it nor the kind of its line ends.
        const prose = value.replaceAll(/\r\n?/gu, '\n').trim();
        return prose === '' ? [] : [told(one, prose)];
      }),
  );
}

/** Tell the first statements that one side has and the other has not. */
function onlyIn(
  one: ReadonlyMap<string, string>,
  other: ReadonlyMap<string, string>,
  what: string,
): readonly string[] {
  const only = [...one].flatMap(([key, shown]) => (other.has(key) ? [] : [shown]));
  return only.length === 0 ? [] : [`${what}: ${only.slice(0, TOLD).join(', ')}.`];
}

/**
 * Name the first statements of a file that its page is not read as, and those that it is read as and
 * that nobody wrote. A page that the loader refuses is left to it, since it has the words for that.
 */
export async function misreadIn(
  text: string,
  written: readonly Quad[],
  terms: PageTerms,
): Promise<readonly string[]> {
  const { context, headings } = terms;
  const loaded = await loadFrontMatter([{ repository: 'page', path: 'page', text }], {
    ...formsOf({ context, headings: [...headings.values()] }),
    isPartOfSet: true,
  });
  if (!loaded.ok) {
    return [];
  }
  const said = statementsIn(written, terms);
  const read = statementsIn(loaded.value.quads, terms);
  const differences = [
    ...onlyIn(said, read, 'Not read as written'),
    ...onlyIn(read, said, 'Read, and not written'),
  ];
  return differences.length === 0 ? [] : [...differences, CURE];
}
