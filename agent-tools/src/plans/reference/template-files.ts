/**
 * The files of the templates: where they are, what their folder holds, and how one differs from what
 * the ontology gives.
 *
 * The templates are the plans of one made-up project, in a folder of plans of its own, beside the
 * files that they name.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { ok, type Result } from '@oaknational/result';

import { toLfText } from '../../core/lf-text.js';
import { LEFT_BY_MACOS, readFolder, type PlanFileSystem, type ReadError } from '../file-system.js';
import { readTree } from '../read-tree.js';

/** The name of the made-up project, as its plans write it before a path. */
export const PROJECT = 'minuteabouts';

/** What holds the made-up project, from the repository's root, and nothing else. */
export const ASSETS_FOLDER = '.agent/skills/planning/plan/assets';
/** The made-up project, from the repository's root. */
export const PROJECT_FOLDER = `${ASSETS_FOLDER}/${PROJECT}`;
/** Its folder of plans, from its own root. */
export const PLANS_FOLDER = 'plans/';

/** How the name of a template ends, after that of the plan that it is: an author copies it without. */
const ENDING = '.template';
const TEMPLATE = `.ttl${ENDING}`;

const REMAKE =
  'run `pnpm --filter @oaknational/agent-tools validate-planning-reference:fix` and `pnpm skills:generate`, and commit the files.';

/** A template, by its path from the repository's root. */
export interface Template {
  readonly file: string;
  readonly text: string;
}

/** What the folder of the templates holds. */
export interface TemplatesFolder {
  readonly templates: readonly Template[];
  /** The path of everything that is no template, and that an author could take for one. */
  readonly strays: readonly string[];
}

/** The path of the plan that a template is, from the root of the made-up project. */
export const planPath = (file: string): string =>
  path.posix.relative(PROJECT_FOLDER, file).slice(0, -ENDING.length);

/** What lies beside the made-up project. */
async function besideProject(
  cwd: string,
  fileSystem: PlanFileSystem,
): Promise<Result<readonly string[], ReadError>> {
  const entries = await readFolder(fileSystem, path.join(cwd, ASSETS_FOLDER));
  return entries.ok
    ? ok(
        entries.value
          .filter(({ name }) => name !== PROJECT && name !== LEFT_BY_MACOS)
          .map(({ name }) => `${ASSETS_FOLDER}/${name}`),
      )
    : entries;
}

/** Read the folder of the templates. */
export async function readTemplates(
  cwd: string,
  fileSystem: PlanFileSystem,
): Promise<Result<TemplatesFolder, ReadError>> {
  const beside = await besideProject(cwd, fileSystem);
  if (!beside.ok) {
    return beside;
  }
  const folder = `${PROJECT_FOLDER}/plans`;
  const read = await readTree(fileSystem, path.join(cwd, folder), (name) => name !== LEFT_BY_MACOS);
  if (!read.ok) {
    return read;
  }
  const files = read.value.map((one) => ({
    file: `${folder}/${one.path}`,
    text: toLfText(one.text),
  }));
  return ok({
    templates: files.filter(({ file }) => file.endsWith(TEMPLATE)),
    strays: [
      ...beside.value,
      ...files.filter(({ file }) => !file.endsWith(TEMPLATE)).map(({ file }) => file),
    ],
  });
}

/** The number of the first line that differs, its end counted as part of it. */
function firstDifference(one: string, other: string): number {
  const lines = one.split(/(?<=\n)/u);
  const others = other.split(/(?<=\n)/u);
  const length = Math.max(lines.length, others.length);
  return 1 + Array.from({ length }).findIndex((_, index) => lines[index] !== others[index]);
}

/** What is wrong with the comments of a template, in a line, or nothing. */
export const difference = ({ file, text }: Template, made: string): readonly string[] =>
  text === made
    ? []
    : [
        `\`${file}\` is not as the ontology makes it, from line ${String(firstDifference(text, made))}. Change a comment in the ontology, and never here. Then ${REMAKE}`,
      ];
