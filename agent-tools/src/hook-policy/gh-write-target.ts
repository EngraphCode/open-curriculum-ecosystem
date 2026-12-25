import { writtenEndpoint } from './gh-api-request.js';
import type { CommandWord } from './gh-command-word.js';
import { asksForHelp, isListedRead, readSubcommand } from './gh-reads.js';
import type { LineReading } from './minted-names.js';
import { isGithubAddress } from './repository-name.js';

/**
 * The repositories that a `gh` command, or one of the bot's commands that take
 * a repository, writes to. A review counts as a write here.
 *
 * @packageDocumentation
 */

/** Stands for the repository that `gh` takes from the clone it runs in, where the command names none. */
export const OF_THE_CLONE = '';

/** The commands that act on a repository, and take the clone's where none is named. */
const ON_A_REPOSITORY: ReadonlySet<string> = new Set(
  'pr issue run workflow release repo label secret variable cache discussion'.split(' '),
);

const OWN_REPOSITORY_OPTION = /^(?:-R|--repo)$/u;
const JOINED_REPOSITORY = /^(?:--repo=|-R=?)(.+)$/u;

/** The `GH_REPO` given to a command, as `GH_REPO=<owner>/<name> gh …` gives it; {@link OF_THE_CLONE} for none. */
function reachingRepository({ before }: CommandWord): string {
  const given = before.findLast(({ text }) => text.startsWith('GH_REPO='));
  return given?.text.slice('GH_REPO='.length) ?? OF_THE_CLONE;
}

/** The repository named with `--repo`; of several, the last, as gh reads them. Read as text, a later one can stand in a body. */
function namedByOption(texts: readonly string[], reading: LineReading): string | undefined {
  const named = texts.flatMap((text, at) =>
    OWN_REPOSITORY_OPTION.test(text)
      ? [texts[at + 1] ?? '']
      : (JOINED_REPOSITORY.exec(text)?.slice(1) ?? []),
  );
  return named.at(reading === 'text' ? 0 : -1);
}

/** The addresses among the operands that stand straight after a `pr`, `issue` or `repo` command. */
function addressesIn(operands: readonly string[], command: string): readonly string[] {
  return /^(?:pr|issue|repo)$/u.test(command)
    ? operands.filter((text) => isGithubAddress(text) || (command === 'repo' && text.includes('/')))
    : [];
}

/** The repositories that a `gh` command other than `gh api` writes to; `reaching` is its `GH_REPO`. */
function writtenByCommand(
  texts: readonly string[],
  reaching: string,
  reading: LineReading,
): readonly string[] {
  const [command, sub, , operands] = readSubcommand(texts);
  const name = `${command} ${sub}`;
  if (isListedRead(texts, true) && name !== 'pr review') {
    return [];
  }
  const addresses = addressesIn(operands, command);
  if (addresses.length > 0) {
    return addresses;
  }
  const option = namedByOption(texts, reading);
  if (option !== undefined) {
    return [option];
  }
  return ON_A_REPOSITORY.has(command) && name !== 'repo create' ? [reaching] : [];
}

/** The repository whose endpoint a `gh api` request writes to. */
function writtenByRequest(command: CommandWord, reading: LineReading): readonly string[] {
  const endpoint = writtenEndpoint(command.args.slice(1), reading);
  const [, owner, name] =
    /^(?:https?:\/\/api\.github\.com)?\/*repos\/([^/]+)\/([^/?]+)/iu.exec(endpoint) ?? [];
  if (owner === undefined || name === undefined) {
    return [];
  }
  // gh fills these in from `GH_REPO`, else from the clone.
  return /^(?:\{owner\}|:owner)$/u.test(owner)
    ? [reachingRepository(command)]
    : [`${owner}/${name}`];
}

/** What starts the bot's command. */
const STARTS_THE_BOT = /^(?:pnpm|npm|npx|node|agent-tools)$/u;

/** What `merge-bot gh` is given: `--repo` first, then a gh command. */
function writtenByBotGh(words: readonly string[], reading: LineReading): readonly string[] {
  const [option, repository = '', ...rest] = words;
  const given = rest[0] === '--' ? rest.slice(1) : rest;
  return option === '--repo' && writtenByCommand(given, '', reading).length > 0 ? [repository] : [];
}

/** The repository that `merge-bot mint-token` mints for, where it names one and does not ask for help. */
function mintedFor(words: readonly string[], reading: LineReading): readonly string[] {
  const named = namedByOption(words, reading);
  return named === undefined || words.some((text) => /^(?:-h|--help)$/u.test(text)) ? [] : [named];
}

/** The repository that one of the bot's commands writes to, or mints a token for, where one is named. */
function writtenByBot({ name, args }: CommandWord, reading: LineReading): readonly string[] {
  const texts = args.map(({ text }) => text);
  const at = texts.indexOf('merge-bot');
  if (!STARTS_THE_BOT.test(name) || at === -1) {
    return [];
  }
  const words = texts.slice(at + 2);
  if (texts[at + 1] === 'gh') {
    return writtenByBotGh(words, reading);
  }
  return texts[at + 1] === 'mint-token' ? mintedFor(words, reading) : [];
}

/**
 * The repositories a command writes to, each as the command names it, or
 * {@link OF_THE_CLONE}; none for a read, and for any other command.
 */
export function writtenRepositories(command: CommandWord, reading: LineReading): readonly string[] {
  if (command.name !== 'gh') {
    return writtenByBot(command, reading);
  }
  const texts = command.args.map(({ text }) => text);
  if (texts.length === 0 || asksForHelp(texts)) {
    return [];
  }
  return texts[0] === 'api'
    ? writtenByRequest(command, reading)
    : writtenByCommand(texts, reachingRepository(command), reading);
}
