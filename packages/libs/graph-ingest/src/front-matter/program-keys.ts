/**
 * What the program itself adds to a plan's fields: where the file is, and the
 * facts of its page. No author may type one of its keys.
 *
 * @packageDocumentation
 */

import type { PageFacts } from './page-facts.js';
import type { PlanOrigin } from './types.js';

const KEYS = [
  'page',
  'lines',
  'characters',
  'page_heading',
  'page_summary',
  'front_matter_characters',
  'front_matter_comments',
  'ticked_boxes',
  'left_empty',
  'id_before',
  'read_from',
  'file_path',
] as const;
const [
  PAGE,
  LINES,
  CHARACTERS,
  PAGE_HEADING,
  PAGE_SUMMARY,
  FRONT_MATTER_CHARACTERS,
  FRONT_MATTER_COMMENTS,
  TICKED_BOXES,
  LEFT_EMPTY,
  ID_BEFORE,
  READ_FROM,
  FILE_PATH,
] = KEYS;

const PROGRAM_KEYS: ReadonlySet<string> = new Set(KEYS);

export function isProgramKey(key: string): boolean {
  return PROGRAM_KEYS.has(key);
}

type AddedValue = string | number | string[] | { [key: string]: AddedValue };

/** What the program found out about one file. */
export interface FileFacts {
  readonly origin: PlanOrigin;
  /** The path that the graph is told, where it is not that of the origin. */
  readonly pathInGraph?: string;
  readonly page: Omit<PageFacts, 'forms'>;
  readonly frontMatterCharacters: number;
  /** Apart from the comments of the page, which nobody asks for. */
  readonly frontMatterComments: number;
  /** The fields that the file gives as an empty list, where they may be one. */
  readonly leftEmpty: readonly string[];
  /** The id that the file had before, where the caller knows of one. */
  readonly idBefore?: string;
  /** True for a file whose page may have any headings, and of which only the title is told. */
  readonly isRecord: boolean;
}

/** Give what is added, all of it under the one key `page`. */
export function addedByProgram(facts: FileFacts): Record<string, AddedValue> {
  const { repository, path } = facts.origin;
  const { heading } = facts.page;
  const page = {
    ...(facts.isRecord ? {} : aboutPlan(facts)),
    ...(heading === undefined ? {} : { [PAGE_HEADING]: heading }),
    [READ_FROM]: repository,
    [FILE_PATH]: facts.pathInGraph ?? path,
  };
  return { [PAGE]: page };
}

function aboutPlan({
  page,
  frontMatterCharacters,
  frontMatterComments,
  leftEmpty,
  idBefore,
}: FileFacts): Record<string, AddedValue> {
  return {
    ...Object.fromEntries(page.sections.map((section) => [section.heading, section.text])),
    [LINES]: page.lines,
    [CHARACTERS]: page.characters,
    [PAGE_SUMMARY]: page.summary,
    [FRONT_MATTER_CHARACTERS]: frontMatterCharacters,
    [FRONT_MATTER_COMMENTS]: frontMatterComments,
    [TICKED_BOXES]: page.tickedBoxes,
    ...(leftEmpty.length === 0 ? {} : { [LEFT_EMPTY]: [...leftEmpty] }),
    ...(idBefore === undefined ? {} : { [ID_BEFORE]: idBefore }),
  };
}
