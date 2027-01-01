/**
 * The check that no text of the planning framework speaks of the human engineer as one known man or woman.
 *
 * It reads the files as text, since a rule in SPARQL sees no comment, no message of a query and no word
 * that the program prints. The cases and the evals are passed over, with the people of their stories. So is every plan.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { map, ok, type Result } from '@oaknational/result';

import { couldNotRun, type CommandInput, type CommandResult } from '../command-result.js';
import {
  readFolder,
  readOne,
  type FolderEntry,
  type PlanFileSystem,
  type ReadError,
  type TextFile,
} from '../file-system.js';
import { readTree } from '../read-tree.js';
import { ONTOLOGY_FOLDER } from '../read-ontology.js';

/** Each folder that is read, and what in it is not. */
const READ: readonly { readonly folder: string; readonly but: readonly string[] }[] = [
  { folder: ONTOLOGY_FOLDER, but: ['cases'] },
  { folder: '.agent/skills/planning/plan', but: ['evals'] },
  { folder: 'agent-tools/src/plans', but: ['test-helpers'] },
];

const isText = (name: string): boolean =>
  /\.(?:jsonld|md|rq|template|ts|ttl)$/u.test(name) && !name.endsWith('.test.ts');

/** Each word of a text, and each part of a name in camel case. */
const PART = /[A-Z]?[a-z]+/gu;

/** A pronoun of a man or a woman. It is spelt so that this file has none in it. */
const PRONOUN = /^(?:h(?:er|ers|im|imself|is)|s?h(?:e|erself))$/iu;

/** One line for each pronoun of a file, with its place. */
export function pronounsIn({ path: file, text }: TextFile): readonly string[] {
  return text
    .split('\n')
    .flatMap((line, at) =>
      (line.match(PART) ?? [])
        .filter((part) => PRONOUN.test(part))
        .map((part) => `  ${file}:${String(at + 1)} says "${part}".`),
    );
}

/** The texts of one entry of a folder: those under a folder in it, or the file itself. */
async function readEntry(
  fileSystem: PlanFileSystem,
  place: string,
  { name, isDirectory }: FolderEntry,
): Promise<Result<readonly TextFile[], ReadError>> {
  if (isDirectory) {
    const files = await readTree(fileSystem, path.join(place, name), isText);
    return map(files, (all) => all.map((file) => ({ ...file, path: `${name}/${file.path}` })));
  }
  return isText(name) ? map(await readOne(fileSystem, place, name), (file) => [file]) : ok([]);
}

/** The texts of one folder, but for the folders in it that are passed over. */
async function readTexts(
  { cwd, fileSystem }: CommandInput,
  folder: string,
  but: readonly string[],
): Promise<Result<readonly TextFile[], ReadError>> {
  const place = path.join(cwd, folder);
  const entries = await readFolder(fileSystem, place);
  if (!entries.ok) {
    return entries;
  }
  const texts: TextFile[] = [];
  for (const entry of entries.value.filter(({ name }) => !but.includes(name))) {
    const read = await readEntry(fileSystem, place, entry);
    if (!read.ok) {
      return read;
    }
    texts.push(...read.value.map((file) => ({ ...file, path: `${folder}/${file.path}` })));
  }
  return ok(texts);
}

/** Look for a pronoun of one person in the texts of the framework, in the repository at `cwd`. */
export async function checkOnePerson(input: CommandInput): Promise<CommandResult> {
  const texts: TextFile[] = [];
  for (const { folder, but } of READ) {
    const read = await readTexts(input, folder, but);
    if (!read.ok) {
      return couldNotRun(read.error);
    }
    texts.push(...read.value);
  }
  const found = texts.flatMap(pronounsIn);
  return found.length === 0
    ? { exitCode: 0, output: ['words: OK (no text speaks of one known person).'], errors: [] }
    : {
        exitCode: 1,
        output: [],
        errors: [
          'words: these texts are public, and speak of the human engineer as one known person. Write "the human engineer", "they" or "the agreement". Mend a template in the ontology.',
          ...found,
        ],
      };
}
