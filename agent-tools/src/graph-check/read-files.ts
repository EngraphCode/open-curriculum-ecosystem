/**
 * Reads the files to check into statements, with the facts of where each thing stands.
 *
 * The facts are general, and say nothing of what the files are about:
 *
 * - `<file> own:path "the/path.ttl"`: each file that could be read.
 * - `<file> own:holds <thing>`: each thing that the file says something of. It is said of the file and not of
 *   the thing, so that a closed shape meets no property that it does not know.
 *
 * @packageDocumentation
 */

import { literal, namedNode, quad } from '@oaknational/graph-core/data-factory';
import type { NamedNode, Quad } from '@oaknational/graph-core/term';

import { readTurtle, type ReadFile } from './read-turtle.js';
import { OWN, OWN_RULES, type Finding, type TextFile } from './types.js';

const PATH = namedNode(`${OWN}path`);
const HOLDS = namedNode(`${OWN}holds`);

/** The files that could be read, and what is wrong with the others. */
export interface ReadFiles {
  readonly files: readonly ReadFile[];
  readonly unread: readonly Finding[];
}

/** The address of a file, which is also the name of its own graph. */
export const addressOfFile = (path: string): NamedNode =>
  namedNode(`https://example.org/oce/graph-check/file/${encodeURI(path)}`);

/** Say that a file could not be read. */
export const fileNotRead = (path: string, why: string): Finding => ({
  rule: OWN_RULES.fileNotRead,
  severity: 'error',
  subject: path,
  files: [path],
  message: `This file could not be read, so no rule was run over it: ${why}`,
});

/** Read each file by itself, so that one that is no Turtle hides no other. */
export function readFiles(texts: readonly TextFile[]): ReadFiles {
  const files: ReadFile[] = [];
  const unread: Finding[] = [];
  for (const text of texts) {
    const read = readTurtle(text);
    if (read.ok) {
      files.push(read.value);
    } else {
      unread.push(fileNotRead(text.path, read.error));
    }
  }
  return { files, unread };
}

/** Where each thing of a file stands. */
export function factsOf({ path, quads }: ReadFile): readonly Quad[] {
  const file = addressOfFile(path);
  const things = new Map(quads.map(({ subject }) => [subject.value, subject]));
  return [
    quad(file, PATH, literal(path)),
    ...[...things.values()].map((thing) => quad(file, HOLDS, thing)),
  ];
}

/** The same statements, in a graph with a name. */
export const inGraph = (quads: readonly Quad[], name: NamedNode): readonly Quad[] =>
  quads.map(({ subject, predicate, object }) => quad(subject, predicate, object, name));
