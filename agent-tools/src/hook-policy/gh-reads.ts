/**
 * The `gh` subcommands that write nothing to GitHub in the caller's name, by
 * the help of gh 2.108.0, and the review submission, which the bot-identity
 * rule's action map gives to the operator's own credential. `gh api` is read by
 * its request (`gh-api-request.ts`). These are the reads in use: any other is
 * refused until it is added here. `checkout`, `clone` and `set-default` are
 * listed because they change only the local clone.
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

/** `gh auth status` printing the stored credential itself; `-a` is the one switch that can stand before `t`. */
const SHOWS_TOKEN = /^(?:-a*t|--show-token)/u;

/** The commands in which `-h` is an option of their own (a host, a home page). */
const OWN_H = /^(?:auth|config|repo (?:create|edit|new))\b/u;

const NAMES_REPOSITORY = /^(?:-R|--repo(?:=|$))/u;

/** The command and subcommand among gh's arguments, past the repository option, what follows from the first other option on, and the operands before that. */
export function readSubcommand(
  args: readonly string[],
): [command: string, sub: string, rest: string[], operands: string[]] {
  const option = args.findIndex((text) => text.startsWith('-') && !NAMES_REPOSITORY.test(text));
  const head = option === -1 ? args : args.slice(0, option);
  const words = head.filter(
    (text, at) => !NAMES_REPOSITORY.test(text) && !/^(?:-R|--repo)$/u.test(head[at - 1] ?? ''),
  );
  return [words[0] ?? '', words[1] ?? '', args.slice(head.length), words.slice(2)];
}

/** Whether the arguments only ask for help or the version: nothing but operands stands before the option. */
export function asksForHelp(args: readonly string[]): boolean {
  const at = args.findIndex((text) => text.startsWith('-'));
  if (args[at] === '-h') {
    return !OWN_H.test(args.slice(0, at).join(' '));
  }
  return args[at] === '--help' || (at === 0 && args[at] === '--version');
}

/**
 * Whether `gh auth` only reads: the stored credential is read inside a command
 * substitution that is a variable's whole value, as the bot-identity rule's
 * worked command reads it, and is never printed.
 */
function authReads(sub: string, rest: readonly string[], captured: boolean): boolean {
  return sub === 'token' ? captured : !rest.some((text) => SHOWS_TOKEN.test(text));
}

/** Whether a `gh` invocation other than `gh api` or a call for help is a listed read or a review submission. */
export function isListedRead(args: readonly string[], captured: boolean): boolean {
  const [command, sub, rest] = readSubcommand(args);
  if (LONE_READS.has(command)) {
    return true;
  }
  const listed = READS.get(command)?.has(sub === 'ls' ? 'list' : sub) === true;
  if (command === 'config') {
    return listed && !args.includes('oauth_token');
  }
  return listed && (command !== 'auth' || authReads(sub, rest, captured));
}
