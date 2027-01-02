/**
 * Files of Turtle, read as statements.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';
import { parseTurtle } from '@oaknational/graph-ingest/turtle';
import { err, ok, type Result } from '@oaknational/result';

import type { TextFile } from '../core/read-files.js';

/** A file that is not Turtle. */
export interface TurtleError {
  readonly name: 'bad-turtle';
  /** Opens with the file's path. */
  readonly message: string;
}

/** Read each file by itself, as Turtle, and put their statements together. The first that is not Turtle is the error. */
export function readTurtle(files: readonly TextFile[]): Result<readonly Quad[], TurtleError> {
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
