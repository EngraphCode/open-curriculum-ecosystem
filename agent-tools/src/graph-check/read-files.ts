/**
 * Reads the files to check into statements, with the facts of where each thing stands.
 *
 * The facts are general, and say nothing of what the files are about:
 *
 * - `<file> own:path "the/path.ttl"`: each file.
 * - `<file> own:notRead true`: each file that could not be read. What that means for a rule, the rule says. At the
 *   commit to compare with, it is said only of a file that has no older version that can be read, as far as is known.
 * - `<file> own:holds <thing>`: each thing that the file says something of. It is said of the file and not of
 *   the thing, so that a closed shape meets no property that it does not know.
 *
 * Two more tell which paths are there in the whole checkout, whatever files are checked. They are many, so each is
 * given only where the ontology asks for it, by declaring the word in its terms with any type:
 *
 * - `<file> own:fileThere "the/path.ts"`: each file, and each link, wherever it leads.
 * - `<folder> own:folderThere "the"`: each folder that holds a file at any depth, but for the root, which has no path.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import { literal, namedNode, quad } from '@oaknational/graph-core/data-factory';
import type { NamedNode, Quad } from '@oaknational/graph-core/term';
import { check } from '@oaknational/graph-validate';

import { readTurtle, type ReadFile } from './read-turtle.js';
import { runEach } from './run-each.js';
import { OWN, OWN_RULES, type Finding, type RefusedFile, type TextFile } from './types.js';

const PATH = namedNode(`${OWN}path`);
const NOT_READ = namedNode(`${OWN}notRead`);
const TRUE = literal('true', namedNode('http://www.w3.org/2001/XMLSchema#boolean'));
const HOLDS = namedNode(`${OWN}holds`);
const FILE_THERE = namedNode(`${OWN}fileThere`);
const FOLDER_THERE = namedNode(`${OWN}folderThere`);
const RDF_TYPE = 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type';

/** The address of a file or a folder. That of a file is also the name of its own graph. */
export const addressOfFile = (path: string): NamedNode =>
  namedNode(`https://example.org/oce/graph-check/file/${encodeURI(path)}`);

const notRead = (path: string, why: string): ReadFile => ({ path, quads: [], notRead: why });

function readOne(file: TextFile | RefusedFile): ReadFile {
  if ('refused' in file) {
    return notRead(file.path, file.refused);
  }
  const read = readTurtle(file);
  return read.ok ? read.value : notRead(file.path, read.error);
}

/**
 * Read each file by itself, so that one that cannot be read hides no other.
 *
 * Some Turtle holds what the engines of the rules refuse, and would stop every rule. So the files are first handed to
 * the engines with no rule at all, and each that they refuse is one that could not be read.
 */
export async function readFiles(
  given: readonly (TextFile | RefusedFile)[],
): Promise<readonly ReadFile[]> {
  const files = given.map(readOne);
  const { failed } = await runEach(files, async (some) =>
    check({ data: some.flatMap(({ quads }) => quads), shapes: [], ruleQueries: [], values: {} }),
  );
  const refused = new Map(failed.map(({ part, why }) => [part, why]));
  return files.map((file) => {
    const why = refused.get(file);
    return why === undefined ? file : notRead(file.path, why);
  });
}

/** Say which files of today could not be read. */
export const unreadOf = (files: readonly ReadFile[]): readonly Finding[] =>
  files.flatMap(({ path, notRead: why }) =>
    why === undefined
      ? []
      : [
          {
            rule: OWN_RULES.fileNotRead,
            severity: 'error',
            subject: path,
            files: [path],
            message: `This file could not be read, so no rule was run over what it says: ${why}`,
          },
        ],
  );

/** Where each thing of a file stands. */
export function factsOf({ path, quads, notRead: why }: ReadFile): readonly Quad[] {
  const file = addressOfFile(path);
  const things = new Map(quads.map(({ subject }) => [subject.value, subject]));
  return [
    quad(file, PATH, literal(path)),
    ...(why === undefined ? [] : [quad(file, NOT_READ, TRUE)]),
    ...[...things.values()].map((thing) => quad(file, HOLDS, thing)),
  ];
}

/** Every folder that holds one of these files at any depth, but for the root. */
function foldersOf(files: readonly string[]): ReadonlySet<string> {
  const folders = new Set<string>();
  for (const file of files) {
    let folder = posix.dirname(file);
    while (folder !== '.' && !folders.has(folder)) {
      folders.add(folder);
      folder = posix.dirname(folder);
    }
  }
  return folders;
}

/**
 * Which files and folders are there, in those of the two words that the terms of an ontology declare.
 *
 * Git still lists a file that a folder has taken the place of. So a path with a file below it is a folder alone.
 */
export function thereOf(files: readonly string[], terms: readonly Quad[]): readonly Quad[] {
  const asks = ({ value }: NamedNode): boolean =>
    terms.some(({ subject, predicate }) => predicate.value === RDF_TYPE && subject.value === value);
  const say = (word: NamedNode, paths: readonly string[]): readonly Quad[] =>
    asks(word) ? paths.map((path) => quad(addressOfFile(path), word, literal(path))) : [];
  const folders = foldersOf(files);
  const notFolders = files.filter((path) => !folders.has(path));
  return [...say(FILE_THERE, notFolders), ...say(FOLDER_THERE, [...folders])];
}

/** The same statements, in a graph with a name. */
export const inGraph = (quads: readonly Quad[], name: NamedNode): readonly Quad[] =>
  quads.map(({ subject, predicate, object }) => quad(subject, predicate, object, name));
