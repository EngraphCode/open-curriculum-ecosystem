/**
 * The person at the terminal that this process runs in.
 *
 * @packageDocumentation
 */

import { readSync } from 'node:fs';
import { isatty } from 'node:tty';

import { writeLine } from '../core/terminal-output.js';
import { type Person } from './command.js';

const STDIN = 0;
const STDOUT = 1;
/** More than the one word that is asked for. A terminal gives one typed line for each read. */
const ANSWER_BYTES = 256;

/** The person who runs this process. */
export function nodePerson(): Person {
  return {
    atTerminal: isatty(STDIN) && isatty(STDOUT),
    ask: (shown) => {
      shown.forEach((line) => {
        writeLine(line);
      });
      const typed = Buffer.alloc(ANSWER_BYTES);
      const length = readSync(STDIN, typed);
      return typed.toString('utf8', 0, length).trim();
    },
  };
}
