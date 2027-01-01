/**
 * What a look at the subagents takes from the computer: its files and its clock, and a
 * file read in pieces.
 *
 * @packageDocumentation
 */

import { closeSync, openSync, readSync } from 'node:fs';

import { nodeFilePorts } from '../node-files.js';
import { linesOf } from './lines.js';
import type { LookPorts } from './look.js';

/** The real computer. */
export const nodeLookPorts: LookPorts = { ...nodeFilePorts, eachLine };

function eachLine(path: string, take: (line: string) => void): boolean {
  let file: number | undefined;
  try {
    file = openSync(path, 'r');
    const from = file;
    linesOf((piece) => readSync(from, piece), take);
    return true;
  } catch {
    return false;
  } finally {
    if (file !== undefined) {
      closeSync(file);
    }
  }
}
