import { err, ok, type Result } from '@oaknational/result';

import { printable } from '../pr-watch/printable.js';
import { isUrlSafeBranchName, readBranchArg, type BranchArgSeams } from './branch-arg.js';

/**
 * The argv contract for `merge-bot retire`. Three flags: `--branch`,
 * required, `--abandoned-by` and `--json`. A delete has no "the branch HEAD
 * is on" default, and a refusal is surfaced, never overridden, so `--force`
 * refuses by name. `--abandoned-by` overrides nothing: it says where the
 * abandonment that a delete needs is on record.
 */

export interface RetireArgs {
  readonly branch: string;
  readonly json: boolean;
  /** Where the branch was said to be abandoned: one printable line, never judged here. */
  readonly abandonedBy: string | undefined;
}

export const RETIRE_USAGE = `merge-bot retire --branch <name> [--abandoned-by <where it was said>] [--json]
  Deletes every name a finished branch has (the local branch, the cached
  origin tracking ref, the remote branch), each by compare-and-swap, once
  each tip has a proof of its own that its commits are kept:
    1. it is an ancestor of the remote default branch's tip; or
    2. it is exactly refs/pull/N/head, read from GitHub, of a merged or closed
       pull request of the bot's repository with this branch as its head. One
       that only contains the commit is no proof.

  Before you run it, look whether the branch holds something the human
  engineer asked for: it never goes before that is on the default branch. No
  program can see that, so whoever runs this command answers for having looked.

  --abandoned-by is needed when the remote branch will be deleted and its tip
  rests on a pull request that was closed without a merge, or merged into
  another branch than the present default. Name a place that can be cited,
  where somebody with the standing to say so abandoned the branch explicitly.
  One line; the report prints it. This program cannot judge it: you answer
  for it. A merge into the default, and a purely local delete, need none.

  Every proof runs before any delete; the remote goes first, as the BOT,
  through GraphQL updateRefs with the proven sha as its beforeOid, so a push
  landing after the proof is kept. The local names go only once the remote
  reads back absent. Just before the first delete the open pull requests,
  each refs/pull/N/head a tip rests on, the default branch's name and tip
  and, for a remote delete, the branch tip are read again: a change refuses.

  Open pull requests are looked for in two repositories: the bot's own and,
  where that is a fork, its parent. One from this branch into any other
  repository is not seen: whoever runs the command looks for it.

  No ref this command may delete is written while reading: a remote branch's
  objects arrive by an objects-only fetch. The reads refresh the default
  branch's tracking ref and origin/HEAD, and follow no tag. The pull requests
  are read under a token that can only read (branch-retire-read); the one that
  deletes (branch-retire) is minted only when a remote delete is due.

  Refuses (exit 3, nothing deleted): main, master, HEAD and the default
  branch in any case; a tip with neither proof; an open pull request from this
  branch or into it, or from it into the parent, whatever proves the tips; an
  open one from a branch of this name whose head repository GitHub does not
  name; a default branch that GitHub reads with another name or tip than
  origin gave; a proof that needs --abandoned-by without it; a branch checked
  out, or mid-rebase or bisect, in any worktree; a local or tracking ref that
  is symbolic; a name another ref matches when case is ignored; an origin that
  is not the bot identity's repository; anything read again before the delete
  that changed. Names are limited to ASCII letters, digits and . _ / -.

  An answer about pull requests that is missing, partial, of an unknown shape
  or too long to read whole is never "none": it fails the run (exit 1) before
  any delete.

  --json puts EXACTLY the outcome object on stdout; diagnostics go to stderr.
  Exit map: 0 retired (or nothing to retire), 1 operational failure, 2 usage,
  3 refusal. A failure after a delete may have happened reports every name:
  deleted, absent, kept (it moved, or was re-created, at the sha it holds),
  failed (the delete did not take), unknown, or not reached. A delete GitHub
  does not accept, read back at another sha, is such a failure: GitHub's
  error cannot say whether a delete happened first. The branch's config
  section goes once it has no local ref; a re-run removes one a failed
  removal left.
`;

/** Flags that will never exist here, and why. */
const REFUSED_FLAGS: Readonly<Record<string, string>> = {
  '--force':
    'there is no force flag: a refusal names a tip or a state to surface, never to override',
  '-f': 'there is no force flag: a refusal names a tip or a state to surface, never to override',
};

interface CollectedRetireFlags {
  readonly branch: string | undefined;
  readonly abandonedBy: string | undefined;
  readonly json: boolean;
}

/** Line and paragraph separators break a line too, and are no control characters. */
const LINE_SEPARATORS = /[\u2028\u2029]/u;

/** Read one `--abandoned-by` value: given once, not blank, one printable line. */
function readCitation(
  current: string | undefined,
  value: string | undefined,
): Result<string, Error> {
  if (current !== undefined) {
    return err(new Error('--abandoned-by given more than once — pass it exactly once'));
  }
  const given = value ?? '';
  const text = given.trim();
  if (text === '' || text.startsWith('-')) {
    return err(new Error('--abandoned-by needs the place where the branch was abandoned'));
  }
  return printable(given) === given && !LINE_SEPARATORS.test(given)
    ? ok(text)
    : err(new Error('--abandoned-by must be one line with no control or format characters'));
}

/** Read the value of one flag that takes one, into the flags collected so far. */
function readValueFlag(
  flag: string,
  value: string | undefined,
  soFar: CollectedRetireFlags,
  seams: BranchArgSeams,
): Result<CollectedRetireFlags, Error> {
  if (flag === '--branch') {
    const branch = readBranchArg(soFar.branch, value, seams, RETIRE_USAGE);
    return branch.ok ? ok({ ...soFar, branch: branch.value }) : branch;
  }
  if (flag === '--abandoned-by') {
    const abandonedBy = readCitation(soFar.abandonedBy, value);
    return abandonedBy.ok ? ok({ ...soFar, abandonedBy: abandonedBy.value }) : abandonedBy;
  }
  return err(new Error(`unknown argument "${printable(flag)}"\n${RETIRE_USAGE}`));
}

/** Walk the argv: refused flags by name, `--json`, and each flag with a value read once. */
function collectFlags(
  rest: readonly string[],
  seams: BranchArgSeams,
): Result<CollectedRetireFlags, Error> {
  let flags: CollectedRetireFlags = { branch: undefined, abandonedBy: undefined, json: false };
  for (let index = 0; index < rest.length; index += 1) {
    const flag = rest[index] ?? '';
    const refusal = REFUSED_FLAGS[flag];
    if (refusal !== undefined) {
      return err(new Error(`${flag} is not a flag of this command — ${refusal}`));
    }
    if (flag === '--json') {
      flags = { ...flags, json: true };
      continue;
    }
    const read = readValueFlag(flag, rest[index + 1], flags, seams);
    if (!read.ok) {
      return read;
    }
    flags = read.value;
    index += 1;
  }
  return ok(flags);
}

export function parseRetireArgs(
  rest: readonly string[],
  seams: BranchArgSeams = {},
): Result<RetireArgs, Error> {
  const collected = collectFlags(rest, seams);
  if (!collected.ok) {
    return collected;
  }
  const { branch, json, abandonedBy } = collected.value;
  if (branch === undefined) {
    return err(new Error(`--branch is required\n${RETIRE_USAGE}`));
  }
  if (!isUrlSafeBranchName(branch)) {
    return err(
      new Error(
        `"${printable(branch)}" holds characters outside ASCII letters, digits and . _ / - ; retire it by hand`,
      ),
    );
  }
  return ok({ branch, json, abandonedBy });
}
