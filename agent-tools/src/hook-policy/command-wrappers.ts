import { basename } from '../shell/interpreter-script.js';

/**
 * What can stand before a command word: shell keywords, and the commands that
 * run another.
 *
 * @packageDocumentation
 */

/** The shell keywords that can stand before a command. */
export const KEYWORDS: ReadonlySet<string> = new Set(
  'if then elif else while until do { ! coproc'.split(' '),
);

/** The commands that run the command after their options, each with the options whose value is the next word. */
export const WRAPPERS: ReadonlyMap<string, ReadonlySet<string>> = new Map(
  [
    ['env', '-u --unset -C --chdir -P'],
    ['command', ''],
    ['noglob', ''],
    ['builtin', ''],
    ['exec', '-a'],
    ['nohup', ''],
    ['setsid', ''],
    ['time', '-f -o'],
    ['timeout', '-k --kill-after -s --signal'],
    ['gtimeout', '-k --kill-after -s --signal'],
    ['lockf', '-t'],
    ['nice', '-n --adjustment'],
    ['stdbuf', '-i -o -e'],
    ['caffeinate', '-t -w'],
    ['sudo', '-u --user -g --group -h --host -p --prompt -C -D --chdir -R -T'],
    ['doas', '-u -C'],
    ['xargs', '-I -J -E -L -n -P -R -S -s -a -d --max-args --max-procs --max-lines --arg-file'],
  ].map(([name, options]) => [name, new Set(options.split(' '))]),
);

/** The wrappers whose first operand is their own (`timeout 60 gh …`, `lockf a.lock gh …`). */
export const TAKES_OPERAND: ReadonlySet<string> = new Set(['timeout', 'gtimeout', 'lockf']);

/** Whether a word is `gh` itself, or stands before a command. */
export function namesCommand(text: string): boolean {
  const name = basename(text);
  return name === 'gh' || KEYWORDS.has(text) || WRAPPERS.has(name);
}
