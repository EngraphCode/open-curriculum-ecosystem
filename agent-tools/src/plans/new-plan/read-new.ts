/**
 * What `--new <level> <file>` asks for.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import { LEVELS, type Level } from './levels.js';

/** A new plan that is asked for. */
export interface AskedNew {
  readonly level: Level;
  /** Where the plan is to lie, as it was given. */
  readonly file: string;
}

const FLAG = '--new';

/** Take the file, which is a loose word after the level, out of the arguments, since no flag may have two. */
export function takeFile(argv: readonly string[]): {
  readonly argv: readonly string[];
  readonly file: string | undefined;
} {
  const flag = argv.findIndex((word) => word === FLAG || word.startsWith(`${FLAG}=`));
  const at = flag + (argv[flag] === FLAG ? 2 : 1);
  const file = flag === -1 ? undefined : argv[at];
  return file === undefined || file === '' || file.startsWith('-')
    ? { argv, file: undefined }
    : { argv: argv.toSpliced(at, 1), file };
}

/** The new plan that is asked for, or what is wrong with how it is. */
export function readNew(
  word: string,
  file: string | undefined,
  isAlone: boolean,
): Result<AskedNew, string> {
  const level = LEVELS.get(word);
  if (level === undefined) {
    return err(
      `Invalid flags: ${FLAG} is given "${word}". It takes a level first: ${[...LEVELS.keys()].join(', ')}.`,
    );
  }
  if (file === undefined) {
    return err(`Invalid flags: ${FLAG} ${word} has no file after it. Name the file to write.`);
  }
  return isAlone ? ok({ level, file }) : err(`Invalid flags: ${FLAG} takes no other option.`);
}
