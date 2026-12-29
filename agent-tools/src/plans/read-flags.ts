/**
 * What the `plans` command is asked to do.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { err, ok, type Result } from '@oaknational/result';

import { parseFlags } from '../core/parse-flags.js';
import type { AddressChange } from './change-address.js';
import { ONTOLOGY_FOLDER } from './read-ontology.js';
import type { Root } from './read-roots.js';

export const OWN_ROOT = {
  repository: 'open-curriculum-ecosystem',
  folder: '.agent/plans/tiers',
} as const;

const MAIN = 'origin/main';

export const USAGE = `Usage: pnpm agent-tools:plans [--root <repository>=<folder>]... [--requests] [--map]
       pnpm agent-tools:plans --stamp [--root <repository>=<folder>]...
       pnpm agent-tools:plans --ids <number>
       pnpm agent-tools:plans --address <new> [--address-was <old>]

Prints which folder each repository's plans are read from. Then it checks the plan files against the
rules of the planning ontology, and prints every error. With none, it prints what has happened,
which refuses nothing: an appetite used up, an initiative that has ended, and one thing repaired for
the third time, also while that repair is in hand; what is in progress;
which work plans are ready, in the order in which to take them up; what each of the others waits
for; what is stated with nobody acting on it; which goals of a strategic plan no
delivery plan advances yet; which proofs nobody writes yet, since they name no
file, or one that is not there and that no plan writes; and the upkeep that goes ahead, or has
ended, without an agreement of its own, with what it restores: small bug fixes, answers to critical
advisories, small maintenance, also where it was stopped, and maintenance of a criterion, with
whether the agreement to the strategic plan above covers it. That list is printed under errors too.
A root is a folder of plans. A plan is a file in it, at any depth, whose name ends in .md. A
README.md that is no plan is passed over, and so is a .DS_Store. Any other file in a root is
refused, and so is any \`type\` there that is no level of plan. A Markdown file elsewhere in the same
checkout is a plan too where its \`type\` is a level of plan. One with a field that only a plan has,
and with no type that is known, is refused. So is a front matter with something before it, outside a
code fence, that gives a level of plan, and a symbolic link that could lead to a plan.
Each repository says in .agent/plans/repositories.json which repositories its plans are read with,
which folders are left to another check, and which hold plans that are not real, such as templates.
The print names each of those folders, with how many plans it holds. It may also name the register
of the requests that plans answer. The print then says how many of the open ones no plan that was
read names, or only plans that were stopped or retired, and --requests prints them all.
The rules and the queries are read from ${ONTOLOGY_FOLDER} in the repository that the
command is run in.

Options (none is required):
  --root <repository>=<folder>     A repository's name, and the folder that holds its plans: a whole
                                   path, or one from the root of the checkout that the command is run
                                   in. May be given more than once, each time with another name.
                                   Default: ${OWN_ROOT.repository}=${OWN_ROOT.folder}
  --files <repository>=<checkout>  The checkout of another repository, in which the files that the
                                   plans name are looked for. That of each root is found by itself.
  --records <repository>=<folder>  A folder that holds decision records or things in use of a
                                   repository. May be given more than once.
  --against <commit>               Main, or a commit of it. The plans are compared with those at the
                                   commit where the branch left it or, on main itself, at the commit
                                   before the merge. Default: ${MAIN}
  --requests                       Print every request too, in the words that it was asked in: first the
                                   open ones that no plan that was read names, or only plans that were
                                   stopped or retired, then those that a plan or a decision record
                                   names, and last those that are settled or hold for all work. Not
                                   for a print that others may read, since it holds what a person said.
  --map                            Print last what serves what, as a nested list of the plans.
  --stamp                          Write into each plan, wherever it lies, an id for each \`id: new\`,
                                   and a new \`version\` where the text has changed, and run no rule.
                                   Each plan that cannot be read is named, with the cause.
  --stamp-ontology                 Write the version of the ontology into it, and check nothing.
  --ids <number>                   Print as many new ids, and do nothing else.
  --address <new>                  Put another start in the place of that of the address of every term,
                                   in each file that git tracks under .agent/ontologies/ and
                                   agent-tools/, name those files, write the version of the ontology,
                                   and do nothing else. It begins with https:// and ends with /, and
                                   stands in none of those files yet. Build and format after it.
  --address-was <old>              With --address: the start to change, where it is another than the
                                   one that the program holds, as after a merge. The new one may then
                                   stand in the files already.
  --help                           Print this.

Exit codes: 0 with no error in a plan, 1 with one or with a plan that was not stamped, 2 when the
command could not do its work.

Examples:
  pnpm agent-tools:plans --root ${OWN_ROOT.repository}=${OWN_ROOT.folder}
  pnpm agent-tools:plans --stamp --root example-plans=/work/example-plans/plans`;

/** A root, and its folder as it was given. */
export interface AskedRoot extends Root {
  readonly given: string;
}

/** What the command is asked to do. */
export interface Asked {
  /** None when none is given. */
  readonly roots: readonly AskedRoot[];
  readonly files: readonly Root[];
  readonly records: readonly Root[];
  readonly against: string;
  readonly withMap: boolean;
  /** Whether every request is printed in its own words, and not only counted. */
  readonly withRequests: boolean;
  readonly mode: 'check' | 'stamp' | 'stamp-ontology';
}

/** How many ids are asked for, where nothing else is. */
export interface AskedIds {
  readonly ids: number;
}

/** Which start the address of every term is given, where nothing else is asked for. */
export interface AskedAddress {
  readonly address: Pick<AddressChange, 'to' | 'was'>;
}

type Flags = Extract<ReturnType<typeof parse>, { ok: true }>['value'];

const parse = (argv: readonly string[]) =>
  parseFlags({
    args: [...argv],
    options: {
      root: { type: 'string', multiple: true },
      files: { type: 'string', multiple: true },
      records: { type: 'string', multiple: true },
      against: { type: 'string' },
      requests: { type: 'boolean' },
      map: { type: 'boolean' },
      stamp: { type: 'boolean' },
      'stamp-ontology': { type: 'boolean' },
      ids: { type: 'string' },
      address: { type: 'string' },
      'address-was': { type: 'string' },
      help: { type: 'boolean' },
    },
  });

function toRoot(flag: string, text: string, cwd: string): Result<AskedRoot, string> {
  const at = text.indexOf('=');
  const folder = text.slice(at + 1);
  return at < 1 || folder === ''
    ? err(`Invalid flags: --${flag} is given "${text}". It takes <repository>=<folder>.`)
    : ok({ repository: text.slice(0, at), folder: path.resolve(cwd, folder), given: folder });
}

function toRoots(
  flag: 'root' | 'files' | 'records',
  flags: Flags,
  cwd: string,
): Result<readonly AskedRoot[], string> {
  const roots: AskedRoot[] = [];
  for (const text of flags[flag] ?? []) {
    const root = toRoot(flag, text, cwd);
    if (!root.ok) {
      return root;
    }
    roots.push(root.value);
  }
  return ok(roots);
}

const MOST_IDS = 1000;

function toIds(text: string): Result<AskedIds, string> {
  const ids = /^[1-9]\d*$/u.test(text) ? Number(text) : 0;
  return ids >= 1 && ids <= MOST_IDS
    ? ok({ ids })
    : err(
        `Invalid flags: --ids is given "${text}". It takes a number from 1 to ${String(MOST_IDS)}.`,
      );
}

function modeOf(flags: Flags): Asked['mode'] {
  if (flags['stamp-ontology'] === true) {
    return 'stamp-ontology';
  }
  return flags.stamp === true ? 'stamp' : 'check';
}

/** What is asked; `help`; or what is wrong with the flags. */
export function readFlags(
  argv: readonly string[],
  cwd: string,
): Result<Asked | AskedAddress | AskedIds | 'help', string> {
  const flags = parse(argv);
  if (!flags.ok) {
    return err(flags.error.message);
  }
  if (flags.value.help === true) {
    return ok('help');
  }
  const { address: to, 'address-was': was } = flags.value;
  if (to !== undefined) {
    return ok({ address: { to, was } });
  }
  if (was !== undefined) {
    return err('Invalid flags: --address-was is given without --address.');
  }
  return flags.value.ids === undefined ? readAsked(flags.value, cwd) : toIds(flags.value.ids);
}

function readAsked(flags: Flags, cwd: string): Result<Asked, string> {
  const roots = toRoots('root', flags, cwd);
  if (!roots.ok) {
    return roots;
  }
  const files = toRoots('files', flags, cwd);
  if (!files.ok) {
    return files;
  }
  const records = toRoots('records', flags, cwd);
  return records.ok
    ? ok({
        roots: roots.value,
        files: files.value,
        records: records.value,
        against: flags.against ?? MAIN,
        withMap: flags.map === true,
        withRequests: flags.requests === true,
        mode: modeOf(flags),
      })
    : records;
}
