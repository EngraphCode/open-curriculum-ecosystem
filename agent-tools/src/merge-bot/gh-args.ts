import { err, ok, type Result } from '@oaknational/result';
import { typeSafeHasOwn, typeSafeKeys } from '@oaknational/type-helpers';

import { printable } from '../pr-watch/printable.js';
import { GH_COMMANDS, type GhCommand, type GhCommandName, type OptionKind } from './gh-commands.js';

/**
 * The argv contract of `merge-bot gh`: an optional `--repo`, an optional
 * `--`, then one gh command from the list in `gh-commands.ts` with options
 * from its own list. Everything else is refused by name, before anything is
 * read or minted. Pure.
 *
 * @packageDocumentation
 */

/** An option as given; a switch has no value. */
interface GivenOption {
  readonly name: string;
  readonly value: string | undefined;
}

/** One gh command, read and allowed. */
export interface GhRequest {
  /** The repository named with `--repo`; the clone's own where none is. */
  readonly repo: string | undefined;
  readonly name: GhCommandName;
  readonly command: GhCommand;
  readonly number: string | undefined;
  readonly options: readonly GivenOption[];
}

const NUMBER = /^[1-9]\d*$/u;

/** What a value of each kind looks like, and how a refusal says so. */
const VALUES: Readonly<
  Record<Exclude<OptionKind, 'switch'>, { readonly shape: RegExp; readonly is: string }>
> = {
  text: { shape: /^[^]*$/u, is: 'a value' },
  branch: { shape: /^[^\s-]\S*$/u, is: 'the name of a branch' },
  file: { shape: /^(?!-$)[^]+$/u, is: 'the path of a file (not -, standard input)' },
  fields: { shape: /^[A-Za-z]+(?:,[A-Za-z]+)*$/u, is: 'field names with commas between them' },
  commit: { shape: /^[0-9a-f]{40}$/u, is: 'a full commit id of 40 characters' },
};

function refusal(message: string): Result<never, Error> {
  return err(new Error(message));
}

/** Read `--repo` and the `--` that may stand before gh's own arguments. */
function readRepo(
  args: readonly string[],
): Result<{ readonly repo: string | undefined; readonly rest: readonly string[] }, Error> {
  const named = args[0] === '--repo';
  const repo = named ? args[1] : undefined;
  if (named && (repo === undefined || repo === '' || repo.startsWith('-'))) {
    return refusal('--repo needs a value, <owner>/<name>');
  }
  const rest = args.slice(named ? 2 : 0);
  return ok({ repo, rest: rest[0] === '--' ? rest.slice(1) : rest });
}

function commandNamed(words: readonly string[]): Result<GhCommandName, Error> {
  const name = words.slice(0, 2).join(' ');
  return typeSafeHasOwn(GH_COMMANDS, name)
    ? ok(name)
    : refusal(
        `"${printable(name)}" is not a gh command this runs. It runs: ${typeSafeKeys(GH_COMMANDS).join(', ')}`,
      );
}

/** An option word parted at its first `=`: the name, and the value joined to it, if one is. */
function partOption(word: string): readonly [name: string, joined: string | undefined] {
  const equals = word.indexOf('=');
  return equals === -1 ? [word, undefined] : [word.slice(0, equals), word.slice(equals + 1)];
}

/** The kind of an option the command may carry. */
function kindOf(name: GhCommandName, flag: string): Result<OptionKind, Error> {
  const options: GhCommand['options'] = GH_COMMANDS[name].options;
  const kind = typeSafeHasOwn(options, flag) ? options[flag] : undefined;
  const allowed = typeSafeKeys(options).join(', ') || 'none';
  return kind === undefined
    ? refusal(`${printable(flag)} is not an option of "${name}" here. Its options: ${allowed}`)
    : ok(kind);
}

/** An option's value, once it looks like one of its kind. */
function readValue(
  flag: string,
  kind: Exclude<OptionKind, 'switch'>,
  value: string | undefined,
): Result<string, Error> {
  const { shape, is } = VALUES[kind];
  return value !== undefined && shape.test(value) ? ok(value) : refusal(`${flag} needs ${is}`);
}

/** Read the option at the head of `words`; `used` is how many words it takes. */
function readOption(
  name: GhCommandName,
  words: readonly string[],
): Result<{ readonly option: GivenOption; readonly used: number }, Error> {
  const [flag, joined] = partOption(words[0] ?? '');
  const kind = kindOf(name, flag);
  if (!kind.ok) {
    return kind;
  }
  if (kind.value === 'switch') {
    return joined === undefined
      ? ok({ option: { name: flag, value: undefined }, used: 1 })
      : refusal(`${flag} takes no value`);
  }
  const value = readValue(flag, kind.value, joined ?? words[1]);
  return value.ok
    ? ok({ option: { name: flag, value: value.value }, used: joined === undefined ? 2 : 1 })
    : value;
}

/** Read every option, each given at most once. */
function readOptions(
  name: GhCommandName,
  words: readonly string[],
): Result<readonly GivenOption[], Error> {
  const options: GivenOption[] = [];
  let at = 0;
  while (at < words.length) {
    const read = readOption(name, words.slice(at));
    if (!read.ok) {
      return read;
    }
    const { option, used } = read.value;
    if (options.some((given) => given.name === option.name)) {
      return refusal(`${option.name} is given more than once`);
    }
    options.push(option);
    at += used;
  }
  return ok(options);
}

/** The pull request's number, straight after the command that needs one. */
function readNumber(name: GhCommandName, word: string | undefined): Result<string, Error> {
  return word !== undefined && NUMBER.test(word)
    ? ok(word)
    : refusal(
        `"${name}" needs the pull request's number straight after it, not an address or a branch`,
      );
}

/** Read one gh command: its name, its number where it takes one, and its options. */
function readCommand(words: readonly string[]): Result<Omit<GhRequest, 'repo'>, Error> {
  const name = commandNamed(words);
  if (!name.ok) {
    return name;
  }
  const command: GhCommand = GH_COMMANDS[name.value];
  const number = command.numbered ? readNumber(name.value, words[2]) : ok(undefined);
  if (!number.ok) {
    return number;
  }
  const options = readOptions(name.value, words.slice(command.numbered ? 3 : 2));
  if (!options.ok) {
    return options;
  }
  const given = new Set(options.value.map((option) => option.name));
  const missing = command.required.filter((flag) => !given.has(flag));
  return missing.length === 0
    ? ok({ name: name.value, command, number: number.value, options: options.value })
    : refusal(`"${name.value}" needs ${missing.join(' and ')}`);
}

/** Read the argv of `merge-bot gh`, or say what of it is not allowed. */
export function parseGhArgs(args: readonly string[]): Result<GhRequest, Error> {
  const start = readRepo(args);
  if (!start.ok) {
    return start;
  }
  const command = readCommand(start.value.rest);
  return command.ok ? ok({ repo: start.value.repo, ...command.value }) : command;
}

/**
 * The argv gh is started with. The repository and every value stand in one
 * word with their option's name, so gh never reads a value as an option.
 */
export function ghArgv(request: GhRequest, repository: string): readonly string[] {
  return [
    ...request.name.split(' '),
    ...(request.number === undefined ? [] : [request.number]),
    `--repo=github.com/${repository}`,
    ...request.options.map(({ name, value }) => (value === undefined ? name : `${name}=${value}`)),
  ];
}
