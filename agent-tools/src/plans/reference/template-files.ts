/**
 * The files of the templates: where they are, what their folder holds, and how it differs from what
 * the ontology gives.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { ok, type Result } from '@oaknational/result';

import { toLfText } from '../../core/lf-text.js';
import {
  LEFT_BY_MACOS,
  readFolder,
  readOne,
  type FolderEntry,
  type PlanFileSystem,
  type ReadError,
} from '../file-system.js';

/** Where the templates are, from the repository's root. */
export const TEMPLATES_FOLDER = '.agent/skills/planning/plan/assets';

const REMAKE =
  'run `pnpm --filter @oaknational/agent-tools validate-planning-reference:fix` and `pnpm skills:generate`, and commit the files.';

/** A file that is made from the ontology, by its path from the repository's root. */
export interface Template {
  readonly file: string;
  readonly text: string;
}

/** What the folder of the templates holds. */
export interface TemplatesFolder {
  /** The text of each template that is there, by its path. */
  readonly texts: ReadonlyMap<string, string>;
  /** The path of each page that looks like a template, and that no tier has. */
  readonly tierless: readonly string[];
  /** The path of everything else. */
  readonly others: readonly string[];
}

const fileOf = (name: string): string => `${TEMPLATES_FOLDER}/${name}`;

/** How the name of a template ends. No plan ends so, and a copy that keeps it is refused in the folder of plans. */
const ENDING = '.md.template';

/** The file of a tier's template, by the tier's name. */
export const templateFile = (tier: string): string => fileOf(`${tier}${ENDING}`);

const isPage = (file: string): boolean => file.endsWith(ENDING) || file.endsWith('.md');

/** What stands in the folder, which need not be there, and which may be no link itself. */
async function entriesOf(
  folder: string,
  fileSystem: PlanFileSystem,
): Promise<Result<readonly FolderEntry[], ReadError>> {
  const beside = await readFolder(fileSystem, path.dirname(folder));
  if (!beside.ok && beside.error.name === 'link') {
    return beside;
  }
  const entries = await readFolder(fileSystem, folder);
  return !entries.ok && entries.error.name === 'missing-file' ? ok([]) : entries;
}

/** Read the folder of the templates. */
export async function readTemplates(
  templates: readonly Template[],
  cwd: string,
  fileSystem: PlanFileSystem,
): Promise<Result<TemplatesFolder, ReadError>> {
  const entries = await entriesOf(path.join(cwd, TEMPLATES_FOLDER), fileSystem);
  if (!entries.ok) {
    return entries;
  }
  const made = new Set(templates.map(({ file }) => file));
  const there = entries.value
    .filter(({ name }) => name !== LEFT_BY_MACOS)
    .map(({ name }) => fileOf(name));
  const texts = new Map<string, string>();
  for (const file of there.filter((one) => made.has(one))) {
    const read = await readOne(fileSystem, cwd, file);
    if (!read.ok) {
      return read;
    }
    texts.set(file, toLfText(read.value.text));
  }
  const strays = there.filter((file) => !made.has(file));
  return ok({
    texts,
    tierless: strays.filter(isPage),
    others: strays.filter((file) => !isPage(file)),
  });
}

/** The number of the first line that differs, its end counted as part of it. */
function firstDifference(one: string, other: string): number {
  const lines = one.split(/(?<=\n)/u);
  const others = other.split(/(?<=\n)/u);
  const length = Math.max(lines.length, others.length);
  return 1 + Array.from({ length }).findIndex((_, index) => lines[index] !== others[index]);
}

/** What is wrong with the file of a template, in a line, or nothing. */
export function difference(
  { file, text }: Template,
  { texts }: TemplatesFolder,
): readonly string[] {
  const there = texts.get(file);
  if (there === undefined) {
    return [`\`${file}\` is not there. To make it, ${REMAKE}`];
  }
  return there === text
    ? []
    : [
        `\`${file}\` differs from the ontology from line ${firstDifference(there, text)}. If the file was edited, change the ontology in its place. Then ${REMAKE}`,
      ];
}
