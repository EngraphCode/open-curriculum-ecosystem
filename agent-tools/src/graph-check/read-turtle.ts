/**
 * Reads the statements of one file.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';
import { parseTurtle } from '@oaknational/graph-ingest/turtle';
import { err, ok, type Result } from '@oaknational/result';

import type { TextFile } from './types.js';

/** A file, and the statements that it holds. */
export interface ReadFile {
  readonly path: string;
  readonly quads: readonly Quad[];
  /** Why it could not be read. It then holds no statement. */
  readonly notRead?: string;
}

/** Read a file as Turtle, or say in words why it is none. */
export function readTurtle({ path, text }: TextFile): Result<ReadFile, string> {
  const read = parseTurtle(text);
  if (read.ok) {
    return ok({ path, quads: [...read.value.dataset] });
  }
  return err(
    read.error.kind === 'turtle-syntax'
      ? read.error.message
      : `a ${read.error.termType} cannot stand as the ${read.error.position} of a statement.`,
  );
}

/** The word at the end of an address, after its namespace. */
export const lastWord = (address: string): string => address.split(/[#/]/u).at(-1) ?? address;
