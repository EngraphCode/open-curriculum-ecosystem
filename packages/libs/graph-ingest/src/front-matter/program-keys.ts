/**
 * What the program itself adds to a plan's fields: where the file is, a mark of
 * its text, and the facts of its page. No author may type one of its keys.
 *
 * @packageDocumentation
 */

import type { FileMarks } from './content-mark.js';
import type { PageFacts } from './page-facts.js';
import type { PlanOrigin } from './types.js';

const KEYS = [
  'page',
  'lines',
  'characters',
  'page_heading',
  'page_summary',
  'content_mark',
  'substance_mark',
  'front_matter_characters',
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
  CONTENT_MARK,
  SUBSTANCE_MARK,
  FRONT_MATTER_CHARACTERS,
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
  readonly page: Omit<PageFacts, 'forms'>;
  /** What changes when the text does, and when what it asks for does. */
  readonly marks: FileMarks;
  readonly frontMatterCharacters: number;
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
    [FILE_PATH]: path,
  };
  return { [PAGE]: page };
}

function aboutPlan({
  page,
  marks,
  frontMatterCharacters,
  idBefore,
}: FileFacts): Record<string, AddedValue> {
  return {
    ...Object.fromEntries(page.sections.map((section) => [section.heading, section.text])),
    [LINES]: page.lines,
    [CHARACTERS]: page.characters,
    [PAGE_SUMMARY]: page.summary,
    [CONTENT_MARK]: marks.content,
    [SUBSTANCE_MARK]: [...marks.substance],
    [FRONT_MATTER_CHARACTERS]: frontMatterCharacters,
    ...(idBefore === undefined ? {} : { [ID_BEFORE]: idBefore }),
  };
}
