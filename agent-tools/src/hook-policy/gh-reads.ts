/**
 * The `gh` subcommands that write nothing to GitHub in the caller's name, by
 * the help of gh 2.108.0, and the review submission, which the bot-identity
 * rule's action map gives to the operator's own credential. `gh api` is read by
 * its request (`gh-api-request.ts`). Whatever is not listed is taken to write.
 * `event listen` is left out: it creates a subscription that lasts 24 hours on
 * the caller's account, which may hold only a limited number of them.
 *
 * @packageDocumentation
 */

const READS: ReadonlyMap<string, ReadonlySet<string>> = new Map(
  [
    ['pr', 'checkout co checks diff list review status view'],
    ['issue', 'list status view'],
    ['run', 'download list view watch'],
    ['workflow', 'list view'],
    ['release', 'download list verify verify-asset view'],
    ['repo', 'clone list read-dir read-file set-default view'],
    ['auth', 'status token'],
    ['label', 'list'],
    ['secret', 'list'],
    ['cache', 'list'],
    ['org', 'list'],
    ['alias', 'list'],
    ['extension', 'list'],
    ['variable', 'get list'],
    ['config', 'get list'],
    ['ruleset', 'check list view'],
    ['gist', 'list view'],
    ['discussion', 'list view'],
    ['project', 'field-list item-list list view'],
    ['search', 'code commits issues prs repos'],
    ['agent-task', 'list view'],
  ].map(([command, subcommands]) => [command, new Set(subcommands.split(' '))]),
);

/** The commands with no subcommand that write nothing; `co` is gh's own alias of `pr checkout`. */
const LONE_READS: ReadonlySet<string> = new Set(['co', 'completion', 'help', 'status']);

/** `gh auth status` printing the stored credential itself. */
const SHOWS_TOKEN = /^(?:-[a-z]*t|--show-token(?:=.*)?)$/u;

const NAMES_REPOSITORY = /^(?:-R|--repo(?:=|$))/u;

/** The command and subcommand among gh's arguments, past the repository option, and what follows from the first other option on. */
function readSubcommand(args: readonly string[]): [command: string, sub: string, rest: string[]] {
  const option = args.findIndex((text) => text.startsWith('-') && !NAMES_REPOSITORY.test(text));
  const head = option === -1 ? args : args.slice(0, option);
  const words = head.filter(
    (text, at) => !NAMES_REPOSITORY.test(text) && !/^(?:-R|--repo)$/u.test(head[at - 1] ?? ''),
  );
  return [words[0] ?? '', words[1] ?? '', args.slice(head.length)];
}

/** Whether the arguments only ask for help or the version: nothing but operands stands before the option. */
function asksForHelp(args: readonly string[]): boolean {
  const option = args.find((text) => text.startsWith('-'));
  return option === '--help' || (option === '--version' && args[0] === option);
}

/**
 * Whether `gh auth` only reads: the stored credential is read inside a command
 * substitution, as the bot-identity rule's worked command reads it, and is
 * never printed.
 */
function authReads(sub: string, rest: readonly string[], captured: boolean): boolean {
  return sub === 'token' ? captured : !rest.some((text) => SHOWS_TOKEN.test(text));
}

/** Whether a `gh` invocation other than `gh api` is a listed read or a review submission. */
export function isListedRead(args: readonly string[], captured: boolean): boolean {
  if (args.length === 0 || asksForHelp(args)) {
    return true;
  }
  const [command, sub, rest] = readSubcommand(args);
  if (LONE_READS.has(command)) {
    return true;
  }
  const listed = READS.get(command)?.has(sub === 'ls' ? 'list' : sub) === true;
  return listed && (command !== 'auth' || authReads(sub, rest, captured));
}
