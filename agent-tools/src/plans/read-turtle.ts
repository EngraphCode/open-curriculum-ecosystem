/**
 * The files of the ontology that are Turtle, read as statements.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';
import { parseTurtle, turtleComments } from '@oaknational/graph-ingest/turtle';
import { err, mapErr, ok, type Result } from '@oaknational/result';

import type { TextFile } from './file-system.js';
import { strayInThemes } from './theme-statements.js';

/** A file of the ontology that is not Turtle, a file of themes that holds something else, a name that two rules have, a term with two words, or a context in a form that is not read. */
export interface OntologyError {
  readonly name: 'bad-turtle' | 'bad-themes' | 'name-twice' | 'word-twice' | 'bad-context';
  /** Opens with the file's path, where it is about one file. */
  readonly message: string;
}

/** Read each file by itself, as Turtle, and put their statements together. The first that is not Turtle is the error. */
export function readTurtle(files: readonly TextFile[]): Result<readonly Quad[], OntologyError> {
  const quads: Quad[] = [];
  for (const { path, text } of files) {
    const parsed = parseTurtle(text);
    if (!parsed.ok) {
      const { error } = parsed;
      const why =
        error.kind === 'turtle-syntax'
          ? error.message
          : `a ${error.termType} cannot be the ${error.position} of a statement`;
      return err({ name: 'bad-turtle', message: `${path}: ${why}` });
    }
    quads.push(...parsed.value.dataset);
  }
  return ok(quads);
}

/** The comments of a file of Turtle, in their order, each without its `#`. A statement says nothing of them. */
export const commentsIn = ({ path, text }: TextFile): Result<readonly string[], OntologyError> =>
  mapErr(turtleComments(text), ({ message }) => ({
    name: 'bad-turtle',
    message: `${path}: ${message}`,
  }));

/** Read each file of themes by itself, and refuse the first that holds anything else. */
export function readThemes(files: readonly TextFile[]): Result<readonly Quad[], OntologyError> {
  const all: Quad[] = [];
  for (const file of files) {
    const quads = readTurtle([file]);
    if (!quads.ok) {
      return quads;
    }
    const stray = strayInThemes(quads.value);
    if (stray !== undefined) {
      return err({ name: 'bad-themes', message: `${file.path}: ${stray}` });
    }
    all.push(...quads.value);
  }
  return ok(all);
}
