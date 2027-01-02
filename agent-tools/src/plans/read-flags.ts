/**
 * What the `plans` command is asked to do.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { err, ok, type Result } from '@oaknational/result';
import { typeSafeKeys } from '@oaknational/type-helpers';

import { parseFlags } from '../core/parse-flags.js';
import { readNew, takeFile, type AskedNew } from './new-plan/read-new.js';
import { ONTOLOGY_FOLDER } from './read-ontology.js';
import type { Root } from './read-roots.js';

export const OWN_ROOT = {
  repository: 'open-curriculum-ecosystem',
  folder: '.agent/plans/tiers',
} as const;

const MAIN = 'origin/main';

export const USAGE = `Usage: pnpm agent-tools:plans [--root <repository>=<folder>]... [--requests] [--map]
       pnpm agent-tools:plans --stamp [--root <repository>=<folder>]...
       pnpm agent-tools:plans --new <level> <file>
       pnpm agent-tools:plans --ids <number>

Prints which folder each repository's plans are read from. Then it checks the plan files against the
rules of the planning ontology, and prints every error. Under them, "To review" names each limit on
a number that is passed. No plan is refused for it: whoever goes past the limit stops the work and
steps back first. With no error, it prints what has happened,
which refuses nothing: an appetite used up, an initiative that has ended, and one thing repaired for
the third time, also while that repair is in hand; what is in progress;
which work plans wait for another or conflict with it, and with which; what is stated with nobody
acting on it; which goals of a strategic plan no
delivery plan advances yet; which proofs nobody writes yet, since they name no
file; and the upkeep that goes ahead, or has
ended, without an agreement of its own, with what it restores: small bug fixes, answers to critical
advisories, small maintenance, also where it was stopped, and maintenance of a criterion, with
whether the agreement to the strategic plan above covers it. That list and the one of the goals are
printed under errors too.
A root is a folder of plans. A plan is a file in it, at any depth, whose name ends in .ttl,
since a plan is Turtle. A .DS_Store is passed over. Any other file in a root is refused, a README.md
and a repositories.json too, and so is a plan in Markdown, wherever it lies. A Turtle file
elsewhere in the same checkout is a plan too where its type is a level of plan, however it writes its
addresses. Markdown is taken for a plan where it says at its head that it is one, or has there what only
a plan has. The same data in another form (.nt, .nq, .trig, .n3, .jsonld, .rdf or .owl) is refused where
it holds a plan. So is each file of these, and each of Turtle, that cannot be read, since nobody can tell
whether it holds one. No program here reads .rdf and .owl. Outside the folder of plans a file with any
other ending is not looked into. A symbolic link that could lead to a plan is refused.
Every page of Markdown under records/non-compliant-plans/, where old plans stand, is passed over, and the
print says how many there are. A plan in Turtle there is refused, as anywhere outside the folder of plans.
Each repository says in .agent/plans/repositories.json which repositories its plans are read with.
It cannot name a folder that is not read. It may also name the register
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
                                   repository, each a page of Markdown or Turtle. Any other file in
                                   it is refused, but for .DS_Store, what is neither Turtle nor a
                                   record in records/non-compliant-plans/, and what is read as
                                   something else, such as a plan. May be given more than once.
  --against <branch>               Main, by the name of its branch: main, where the repository has no
                                   remote, and no other there. Where it has one, ${MAIN} has to
                                   be fetched, and a branch that is given to be at the same commit.
                                   The plans are compared with those at the commit where the branch
                                   that is checked out left it or, on main itself, at the commit
                                   before the merge, whatever branch is given. While a file that git
                                   tracks is changed there and in no commit, it is the last commit of
                                   main. Default: ${MAIN}
  --requests                       Print every request too, in the words that it was asked in: first the
                                   open ones that no plan that was read names, or only plans that were
                                   stopped or retired, then those that a plan or a decision record
                                   names, and last those that are settled or hold for all work. Not
                                   for a print that others may read, since it holds what a person said.
  --map                            Print last what serves what, as a nested list of the plans.
  --stamp                          Write into each plan, wherever it lies, a new \`version\` where the
                                   text has changed, and run no rule. A plan and its parts take their ids from --ids.
                                   A new file is refused until its title is written, and the text of
                                   each decision, criterion and proof.
                                   Each plan that cannot be read is named, with the cause.
                                   In a file of goals, it writes each plan:signedMark that is "new".
  --stamp-ontology                 Write the version of the ontology into it, and check nothing.
  --new <level> <file>             Write a new plan from the template of its level, with ids of its own
                                   and empty texts, and print what is missing. No file is written over.
                                   The level is vision, initiative, strategic-plan, delivery-plan,
                                   work-plan or job-card. The file is a whole path, or one from the
                                   root of the checkout that the command is run in.
  --ids <number>                   Print as many new ids, and do nothing else.
  --help                           Print this.

Exit codes: 0 with no error, also with something to review, 1 with one or with a plan that was not stamped, 2 when the
command could not do its work, or the disk refused a file to --stamp.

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

/** The new plan that is asked for, where nothing else is. */
interface AskedNewPlan {
  readonly newPlan: AskedNew;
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
      new: { type: 'string' },
      ids: { type: 'string' },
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
): Result<Asked | AskedIds | AskedNewPlan | 'help', string> {
  const loose = takeFile(argv);
  const flags = parse(loose.argv);
  if (!flags.ok) {
    return err(flags.error.message);
  }
  if (flags.value.new !== undefined) {
    const isAlone = typeSafeKeys(flags.value).length === 1;
    const newPlan = readNew(flags.value.new, loose.file, isAlone);
    return newPlan.ok ? ok({ newPlan: newPlan.value }) : newPlan;
  }
  if (flags.value.help === true) {
    return ok('help');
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
