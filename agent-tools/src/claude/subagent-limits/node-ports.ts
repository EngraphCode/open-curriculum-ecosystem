/**
 * What a look at the subagents takes from the computer: the ports of the goal alignment check, and a
 * file read in pieces.
 *
 * @packageDocumentation
 */

import { closeSync, openSync, readSync } from 'node:fs';

import { nodeCheckPorts } from '../alignment-check/node-io.js';
import { linesOf } from './lines.js';
import type { LookPorts } from './look.js';

/** The real computer. */
export const nodeLookPorts: LookPorts = { ...nodeCheckPorts, eachLine };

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
