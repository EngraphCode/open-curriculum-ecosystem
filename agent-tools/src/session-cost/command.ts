/**
 * The `session-cost` command: what a session has cost so far, from the platform's transcripts.
 *
 * It is given the file system, reads only, and prints no text of a transcript but, with `--starts`,
 * the paths of files.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import { errorCodeOf } from '../core/error-code.js';
import { requireIsoDateTimeResult } from '../core/iso-date-time.js';
import { parseFlags } from '../core/parse-flags.js';
import { couldNotRun, wronglyCalled, type CommandResult } from '../plans/command-result.js';
import type { SkillUseFileSystem } from '../skill-use/file-system.js';
import { countSession, type Window } from './count-session.js';
import { printCount } from './print-count.js';
import type { StartsAsked } from './print-start.js';
import { readSession } from './read-session.js';

/** What the command is run with. */
export interface SessionCostInput {
  readonly argv: readonly string[];
  readonly fs: SkillUseFileSystem;
}

const USAGE = `Usage: pnpm agent-tools:session-cost <session id> --project <folder> [--from <time>] [--until <time>]
       pnpm agent-tools:session-cost <session id> --project <folder> --starts [--page <path>]

Prints what a Claude Code session has cost so far, at list price: the main session, each agent
below it, and the sum. It reads the transcripts as they stand and writes no file.

  <session id>        The session's id, or the start of it. It comes first.
  --project <folder>  The folder of the platform's projects/ that holds the session's transcript.
                      Through pnpm, a relative one starts at the root of the repository.
  --from <time>       Count only calls of this time or later, such as 2027-01-04T10:00:00Z.
  --until <time>      Count only calls before this time.
  --starts            Print also how the main session and each agent began: the tokens at the first
                      request and at the first act (Edit, Write, NotebookEdit or Agent), and the ten
                      largest files that Read gave before it, then the middle figures of each kind of
                      agent. It prints the paths of files, which nothing else here does. It takes no
                      --from and no --until.
  --page <path>       With --starts: say for each agent whether the page whose path ends so was read,
                      named in a shell command or not read before its first Edit or Write of a
                      code file, and whether its brief names it.
  --help              Print this.

Exit codes: 0 when it printed a count, 2 when it could not.`;

const SESSION_ID = /^[0-9a-f][0-9a-f-]{5,35}$/u;

function readTime(text: string | undefined, flag: string): Result<string | undefined, Error> {
  if (text === undefined) {
    return ok(undefined);
  }
  const time = requireIsoDateTimeResult(text, flag);
  return time.ok ? ok(new Date(time.value).toISOString()) : time;
}

function readWindow(from: string | undefined, until: string | undefined): Result<Window, string> {
  const start = readTime(from, '--from');
  const end = readTime(until, '--until');
  if (!start.ok || !end.ok) {
    return err('--from and --until each take a time with its zone, such as 2027-01-04T10:00:00Z.');
  }
  return (start.value ?? '') < (end.value ?? '~')
    ? ok({ from: start.value, until: end.value })
    : err('--from must be before --until.');
}

interface Asked {
  readonly session: string;
  readonly project: string;
  readonly window: Window;
  readonly starts: StartsAsked | undefined;
}

/** Read what is asked about the starts, which are of a whole session and so take no window. */
function readStarts(
  isAsked: boolean,
  page: string | undefined,
  { from, until }: Window,
): Result<StartsAsked | undefined, string> {
  if (!isAsked) {
    return page === undefined ? ok(undefined) : err('--page goes with --starts.');
  }
  if (from !== undefined || until !== undefined) {
    return err('--starts takes no --from and no --until.');
  }
  return page === '' ? err('--page takes the end of a path.') : ok({ page });
}

function readArguments([session = '', ...args]: readonly string[]): Result<Asked, string> {
  const text = { type: 'string' } as const;
  const flags = parseFlags({
    args,
    options: { project: text, from: text, until: text, starts: { type: 'boolean' }, page: text },
  });
  if (!flags.ok) {
    return err(flags.error.message);
  }
  const { project, from, until, starts = false, page } = flags.value;
  if (!SESSION_ID.test(session) || project === undefined) {
    return err('Give first a session id, or six characters or more of its start, and --project.');
  }
  const window = readWindow(from, until);
  if (!window.ok) {
    return window;
  }
  const asked = readStarts(starts, page, window.value);
  return asked.ok ? ok({ session, project, window: window.value, starts: asked.value }) : asked;
}

/** Run the command. */
export async function runSessionCost({ argv, fs }: SessionCostInput): Promise<CommandResult> {
  if (argv.includes('--help')) {
    return { exitCode: 0, output: [USAGE], errors: [] };
  }
  const asked = readArguments(argv);
  if (!asked.ok) {
    return wronglyCalled(asked.error, USAGE);
  }
  const { session, project, window, starts } = asked.value;
  try {
    const read = await readSession(fs, project, session);
    return read.ok
      ? {
          exitCode: 0,
          output: printCount(countSession(read.value, window), window, starts),
          errors: [],
        }
      : couldNotRun({ name: 'no-count', message: read.error });
  } catch (error) {
    // The message of a failure can hold a folder, so only its code is printed.
    const code = error instanceof Error ? errorCodeOf(error) : undefined;
    return couldNotRun({ name: 'no-count', message: `Something failed (${code ?? 'no code'}).` });
  }
}
