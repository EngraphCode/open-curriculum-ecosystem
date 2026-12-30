/**
 * What was pushed to the project's repositories, and which pull requests changed.
 *
 * @remarks
 * The program gathers this, and what lies in the worktrees (`worktrees.ts`), so that the agent, which
 * reads texts that anybody may have written, needs neither the network nor a command that could reach
 * it. Each command here is fixed. What one of them could not show is named among the facts, and never
 * left out in silence.
 *
 * @packageDocumentation
 */

import { createHash } from 'node:crypto';

import { err, ok, type Result } from '@oaknational/result';
import { z } from 'zod';

import { parseJsonLine } from '../../core/parse-json-line.js';
import type { Project, ProjectClone } from './clones.js';
import { fetchOrigin, git, linesOf, look, type LookContext, whyNot } from './look.js';

/** How many pull requests and branches of one repository are shown, the newest first. */
const SHOWN = 50;

const pullRequestsSchema = z.array(
  z.looseObject({
    state: z.string(),
    updatedAt: z.iso.datetime(),
    mergedAt: z.iso.datetime().nullable(),
    closedAt: z.iso.datetime().nullable(),
    headRefName: z.string(),
    isCrossRepository: z.boolean(),
    mergeCommit: z.object({ oid: z.string() }).nullable(),
  }),
);

/** A pull request as `gh` gives it, of which only these fields are read here. */
type PullRequest = z.infer<typeof pullRequestsSchema>[number];

const PULL_REQUEST_FIELDS =
  'number,title,state,isDraft,headRefName,headRefOid,isCrossRepository,baseRefName,createdAt,updatedAt,mergedAt,closedAt,mergeCommit';

/** What GitHub shows of one repository. */
export interface PushedWork {
  readonly repository: string;
  readonly folder: string;
  /** Its pushed branches, the newest commit first: time, commit and name. */
  readonly newestBranches: readonly string[];
  /** Its pull requests that changed since the given time, without those that had ended before it. */
  readonly pullRequestsChanged: readonly PullRequest[];
  /** The merge commits of pull requests since then whose work the owner directs elsewhere. */
  readonly mergedElsewhere: readonly string[];
  /** What could not be seen, or not whole. */
  readonly notSeen: readonly string[];
}

/** What was pushed or changed, over every repository. */
export interface PushedLook {
  readonly repositories: readonly PushedWork[];
  /** A digest of every pushed branch; absent where one repository could not be fetched. */
  readonly branches: string | undefined;
}

/** Fetch every repository, and see what was pushed or changed on GitHub. */
export async function lookAtPushedWork(
  project: Project,
  since: Date,
  context: LookContext,
): Promise<PushedLook> {
  const looks = await Promise.all(
    project.clones.map((clone) => lookAtRepository(clone, since, context)),
  );
  const heads = looks.map((look) => look.heads);
  return {
    repositories: looks.map((look) => look.work),
    branches: heads.includes(undefined)
      ? undefined
      : createHash('sha256').update(JSON.stringify(heads)).digest('hex'),
  };
}

async function lookAtRepository(
  clone: ProjectClone,
  since: Date,
  context: LookContext,
): Promise<{ readonly work: PushedWork; readonly heads: string | undefined }> {
  const fetched = await fetchOrigin(clone.folder, context);
  const heads = await git(
    clone.folder,
    [
      'for-each-ref',
      '--sort=-committerdate',
      '--format=%(committerdate:iso-strict) %(objectname:short=12) %(refname:short)',
      'refs/remotes/origin',
    ],
    context,
  );
  const branches = heads.ok ? withoutElsewhere(heads.value, clone) : '';
  const listed = await pullRequests(clone, context);
  const changed = listed.ok
    ? listed.value.filter((request) => Date.parse(request.updatedAt) >= since.getTime())
    : [];
  const { here, mergedElsewhere } = sortOut(
    changed.filter((request) => !endedBefore(request, since)),
    clone,
  );
  return {
    heads: fetched.ok && heads.ok ? branches : undefined,
    work: {
      repository: clone.fullName,
      folder: clone.folder,
      newestBranches: linesOf(branches).slice(0, SHOWN),
      pullRequestsChanged: here,
      mergedElsewhere,
      notSeen: [
        ...whyNot('the newest branches', fetched),
        ...whyNot('the branches', heads),
        ...whyNot('the pull requests', listed),
        ...(changed.length === SHOWN ? ['pull requests that changed before these fifty'] : []),
      ],
    },
  };
}

/** The lines of the pushed branches (time, commit and name) without those that are directed elsewhere. */
function withoutElsewhere(heads: string, { elsewhere }: ProjectClone): string {
  const named = new Set([...elsewhere].map((branch) => `origin/${branch}`));
  return heads
    .split('\n')
    .filter((line) => !named.has(line.split(' ')[2] ?? ''))
    .join('\n');
}

/** Part the pull requests of branches that are directed elsewhere from the others. A fork's branch is none. */
function sortOut(
  requests: readonly PullRequest[],
  { elsewhere }: ProjectClone,
): { readonly here: readonly PullRequest[]; readonly mergedElsewhere: readonly string[] } {
  const isElsewhere = ({ headRefName, isCrossRepository }: PullRequest): boolean =>
    !isCrossRepository && elsewhere.has(headRefName);
  return {
    here: requests.filter((request) => !isElsewhere(request)),
    mergedElsewhere: requests
      .filter(isElsewhere)
      .flatMap(({ mergeCommit }) => (mergeCommit === null ? [] : [mergeCommit.oid])),
  };
}

/**
 * Whether a pull request was merged or closed before a time. What changes on it later is small, such as
 * its branch being deleted, a label or a comment.
 */
function endedBefore({ state, mergedAt, closedAt }: PullRequest, time: Date): boolean {
  const endedAt = mergedAt ?? closedAt;
  return state !== 'OPEN' && endedAt !== null && Date.parse(endedAt) < time.getTime();
}

async function pullRequests(
  clone: ProjectClone,
  context: LookContext,
): Promise<Result<readonly PullRequest[], string>> {
  const printed = await look(
    'gh',
    [
      'pr',
      'list',
      '--repo',
      clone.fullName,
      '--state',
      'all',
      '--search',
      'sort:updated-desc',
      '--limit',
      String(SHOWN),
      '--json',
      PULL_REQUEST_FIELDS,
    ],
    context,
  );
  if (!printed.ok) {
    return printed;
  }
  const parsed = pullRequestsSchema.safeParse(parseJsonLine(printed.value));
  return parsed.success
    ? ok(parsed.data)
    : err('gh printed something that is no list of pull requests');
}
