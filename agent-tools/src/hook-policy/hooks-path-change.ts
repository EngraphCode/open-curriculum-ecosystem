import type { OptionSpec } from './argv-option-spec.js';
import {
  collectInvocationArguments,
  isRunByFind,
  type InvocationArguments,
} from './argv-options.js';
import { readGitGlobalOptions } from './git-global-reading.js';
import { receivedWords } from './received-words.js';
import { basename } from '../shell/interpreter-script.js';
import type { ShellWord } from '../shell/shell-words.js';

/**
 * Whether a command would change `core.hooksPath`, the setting that says where
 * git finds its hooks: for one command (`git -c`, `--config-env`), for those
 * after it (`git config`), or by the variables that git reads settings from.
 * Reading the setting is allowed. So is the install, whose own process sets it.
 *
 * @packageDocumentation
 */

/** The setting's name, whose case git does not read, in lower case. */
const HOOKS_PATH = 'core.hookspath';
const HOOKS_SECTION = 'core';

/** The variables that give git a setting; the first names it, the second holds names and values. */
const GIVEN_BY_VARIABLE =
  /^GIT_CONFIG_(?:KEY_\d+=core\.hookspath$|PARAMETERS=.*\bcore\.hookspath\b)/isu;

/** The options of `git config` that take a value or say what it does (git 2.54, `git config -h`). */
const gitConfig: readonly OptionSpec[] = [
  { name: 'file', short: 'f', arg: 'required' },
  { name: 'blob', arg: 'required' },
  { name: 'type', short: 't', arg: 'required' },
  { name: 'default', arg: 'required' },
  { name: 'comment', arg: 'required' },
  { name: 'value', arg: 'required' },
  { name: 'url', arg: 'required' },
  { name: 'get' },
  { name: 'get-all' },
  { name: 'get-regexp' },
  { name: 'get-urlmatch' },
  { name: 'get-color' },
  { name: 'get-colorbool' },
  { name: 'unset' },
  { name: 'unset-all' },
  { name: 'rename-section' },
  { name: 'remove-section' },
];

const READS = ['get', 'get-all', 'get-regexp', 'get-urlmatch', 'get-color', 'get-colorbool'];
const UNSETS = ['unset', 'unset-all'];
const CHANGES_SECTION = ['rename-section', 'remove-section'];

/** Whether operands that open with a subcommand (`git config set <name>`) change the setting or its section. */
function changesBySubcommand(subcommand: string, name: string): boolean {
  return CHANGES_SECTION.includes(subcommand)
    ? name === HOOKS_SECTION
    : (subcommand === 'set' || subcommand === 'unset') && name === HOOKS_PATH;
}

/** Whether options with a name after them (`git config --unset <name>`), or a name and a value, change either. */
function changesByOption(present: ReadonlySet<string>, name: string, hasValue: boolean): boolean {
  const has = (option: string): boolean => present.has(option);
  if (READS.some(has)) {
    return false;
  }
  return CHANGES_SECTION.some(has)
    ? name === HOOKS_SECTION
    : name === HOOKS_PATH && (hasValue || UNSETS.some(has));
}

/** Whether these arguments of `git config` change the setting, or the section that holds it. */
function changesByConfig({ present, operands }: InvocationArguments): boolean {
  const [first = '', second = ''] = operands.map((operand) => operand.toLowerCase());
  return changesBySubcommand(first, second) || changesByOption(present, first, operands.length > 1);
}

/** How many words naming git are read in one command, so that the cost stays linear. */
const MAX_COMMAND_WORDS = 8;

function changesFrom(words: readonly ShellWord[], gitAt: number): boolean {
  const { subcommands, configured } = readGitGlobalOptions(words, gitAt + 1);
  const runByFind = isRunByFind(words.slice(0, gitAt));
  return (
    configured.includes(HOOKS_PATH) ||
    subcommands
      .slice(0, MAX_COMMAND_WORDS)
      .some(
        (index) =>
          words[index]?.text === 'config' &&
          changesByConfig(collectInvocationArguments(words.slice(index + 1), gitConfig, runByFind)),
      )
  );
}

function changesInWords(words: readonly ShellWord[]): boolean {
  const named = words.flatMap((word, index) => (basename(word.text) === 'git' ? [index] : []));
  return (
    words.some((word) => GIVEN_BY_VARIABLE.test(word.text)) ||
    named.slice(0, MAX_COMMAND_WORDS).some((index) => changesFrom(words, index))
  );
}

/**
 * Whether one simple command changes the setting. It is read without its
 * redirections, which are the shell's, and with them in place, since in the
 * line's text a `>` may have been quoted and the word after it the command.
 */
export function changesHooksPath(words: readonly ShellWord[]): boolean {
  return changesInWords(receivedWords(words)) || changesInWords(words);
}
