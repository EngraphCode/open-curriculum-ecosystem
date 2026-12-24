/**
 * What the program itself adds to a plan's fields: where the file is held, and
 * the facts of its page. No author may type one of its keys.
 *
 * @packageDocumentation
 */

import type { PageFacts } from './page-facts.js';

const KEYS = [
  'page',
  'lines',
  'characters',
  'page_heading',
  'page_summary',
  'held_in',
  'empty',
  'digest',
] as const;
const [PAGE, LINES, CHARACTERS, PAGE_HEADING, PAGE_SUMMARY, HELD_IN, EMPTY, DIGEST] = KEYS;

const PROGRAM_KEYS: ReadonlySet<string> = new Set(KEYS);

export function isProgramKey(key: string): boolean {
  return PROGRAM_KEYS.has(key);
}

type AddedValue = string | number | boolean | { [key: string]: AddedValue };

/** Give what is added, all of it under the one key `page`. */
export function addedByProgram(
  repository: string,
  { lines, characters, heading, summary, sections }: PageFacts,
): Record<string, AddedValue> {
  const headings = Object.fromEntries(
    sections.map((section) => [
      section.heading,
      { [EMPTY]: section.empty, [DIGEST]: section.digest },
    ]),
  );
  const page = {
    ...headings,
    [LINES]: lines,
    [CHARACTERS]: characters,
    ...(heading === undefined ? {} : { [PAGE_HEADING]: heading }),
    [PAGE_SUMMARY]: summary,
    [HELD_IN]: repository,
  };
  return { [PAGE]: page };
}
