/**
 * Whether the page of a plan in Turtle is read as the Turtle says it: a heading inside a block of
 * prose would begin a section that nobody stated.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';
import { loadFrontMatter } from '@oaknational/graph-ingest/front-matter';

import type { PageTerms } from './page-terms.js';
import { PAGE_HEADING, type Body } from './turtle-body.js';
import { PLAN_BASE } from './vocabulary.js';

/** Any id will do, since only the page is read. */
const ID = '01900000-0000-7000-8000-000000000000';

/** A block without what the loader does not keep of it: the space round it, and the kind of its line ends. */
const asKept = (property: string, text = ''): string =>
  property === PAGE_HEADING ? text : text.replaceAll(/\r\n?/gu, '\n').trim();

const readOf = (quads: readonly Quad[], property: string): string =>
  quads.find(({ predicate }) => predicate.value === property)?.object.value ?? '';

/**
 * Name each block that the loader reads as something else than went in, a section that nobody stated
 * among them. A page that the loader refuses is left to it, since it has the words for that.
 */
export async function misreadIn(
  { text, blocks }: Body,
  { context, headings }: Pick<PageTerms, 'context' | 'headings'>,
): Promise<readonly string[]> {
  const page = { repository: 'page', path: 'page', text: `---\nid: ${ID}\n---\n\n${text}\n` };
  const loaded = await loadFrontMatter([page], {
    context,
    base: PLAN_BASE,
    headings: [...headings.values()],
  });
  if (!loaded.ok) {
    return [];
  }
  return [...new Set([...blocks.keys(), ...headings.keys()])]
    .filter(
      (property) => readOf(loaded.value.quads, property) !== asKept(property, blocks.get(property)),
    )
    .map(
      (property) =>
        `<${property}> is not read from the page as it is said here. Take out of the prose each heading of the first or second level and each comment, and give each section by its own property. A title is one line of plain words.`,
    );
}
