import {
  GIT_GLOBAL_OPTIONS_WITH_ARGUMENT,
  GIT_GLOBAL_OPTIONS_WITHOUT_ARGUMENT,
} from '../shell/git-global-options.js';
import type { ShellWord } from '../shell/shell-words.js';

/**
 * The Bash guard's reading of git's own options, the words between `git`
 * and its subcommand (`git -C <path> --no-pager reset …`).
 *
 * @packageDocumentation
 */

/** What git's own options before the subcommand tell the guard. */
export interface GitGlobalReading {
  /** The index of every word that may be the subcommand, under each reading of the options. */
  readonly subcommands: readonly number[];
  /** Whether an option can define a git alias, directly or by an include, which the guard does not resolve. */
  readonly setsAlias: boolean;
  /** The name of each setting that an option gives, in lower case, since git reads those parts of it in any case. */
  readonly configured: readonly string[];
}

/**
 * Words past a git global option to the next: one for an `=`-joined value or
 * an option that takes none, two for one that takes a value, and either for
 * an option in neither table, so a gap in the tables fails closed.
 */
function globalOptionSteps(text: string): readonly number[] {
  if (text.includes('=') || GIT_GLOBAL_OPTIONS_WITHOUT_ARGUMENT.has(text)) {
    return [1];
  }
  return GIT_GLOBAL_OPTIONS_WITH_ARGUMENT.has(text) ? [2] : [1, 2];
}

/**
 * The configuration an option sets, `name=value` for `-c` and `name=envvar`
 * for `--config-env`, separate or joined; undefined for any other option.
 */
function configurationSet(text: string, next: string | undefined): string | undefined {
  if (text === '-c' || text === '--config-env') {
    return next;
  }
  if (text.startsWith('--config-env=')) {
    return text.slice('--config-env='.length);
  }
  return text.startsWith('-c') ? text.slice(2) : undefined;
}

/** Sections whose keys define an alias or include a file that can define one. */
const ALIASING_SECTIONS: readonly string[] = ['alias.', 'include.', 'includeif.'];

/** Whether a setting can define an alias: its name is in a section above. */
function canDefineAlias(name: string): boolean {
  return ALIASING_SECTIONS.some((section) => name.startsWith(section));
}

/**
 * Read git's own options from `start`: every word that may be the subcommand,
 * the settings the options give, and whether one can define an alias. Each word
 * is reached at most once, so the cost is linear in the words.
 */
export function readGitGlobalOptions(words: readonly ShellWord[], start: number): GitGlobalReading {
  const reached = new Set<number>([start]);
  const subcommands: number[] = [];
  const configured: string[] = [];
  for (const [index, word] of words.entries()) {
    if (!reached.has(index)) {
      continue;
    }
    if (!word.text.startsWith('-')) {
      subcommands.push(index);
      continue;
    }
    const configuration = configurationSet(word.text, words[index + 1]?.text);
    if (configuration !== undefined) {
      configured.push((configuration.split('=', 1)[0] ?? '').toLowerCase());
    }
    globalOptionSteps(word.text).forEach((step) => reached.add(index + step));
  }
  return { subcommands, setsAlias: configured.some(canDefineAlias), configured };
}
