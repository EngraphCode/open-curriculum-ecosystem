import { err, ok, type Result } from '@oaknational/result';
import { z } from 'zod';

import {
  isFullCommit,
  localReviewBody,
  REVIEW_VERDICTS,
  verdictOf,
} from '../pr-watch/local-review-format.js';
import { readLocalReviews } from '../pr-watch/local-reviews.js';
import { printable } from '../pr-watch/printable.js';
import type { GitCommandResult, GitExecutor } from './git-executor.js';
import { restJson } from './github-rest.js';
import type { GithubApiFetch } from './mint-installation-token.js';
import { machineLocalFault, type MachineLocalPaths } from './local-review-privacy.js';
import type { Prepared } from './pull-request-prepared.js';
import { postIssueComment, refused, type Outcome } from './pull-request-github.js';
import { resolveGitContext } from './push-git.js';
import type { BotIdentity, BotRepository } from './resolve-identity.js';

/**
 * The `local-review` verb: a reviewer's report, run off GitHub, posted on
 * the pull request as the bot, under the fixed head the merge tool reads as
 * a local review leg (`pr-watch/local-review-format.ts`).
 *
 * The commit the comment states is the one HEAD names in the checkout the
 * verb runs in; uncommitted changes in the working tree are not detected,
 * so what the reviewer read is committed first. Everything that can refuse
 * without GitHub is settled before the mint: the report is not empty, holds
 * no machine-local path, names
 * no account (`@` is live on GitHub, and a review bot's trigger phrase asks
 * it for a round), ends with its one verdict line from the closed set by
 * the reading's own grammar (`verdictOf`), and the
 * comment composed from it reads back, by the reading's own parse, as a
 * review of that commit (so a report that quotes a second reviewed-commit
 * line is refused here, not on the pull request). After the mint it reads
 * the pull request and refuses, posting nothing, when it is not open or its
 * head is not that commit.
 *
 * The report goes on the pull request whole, so reading it for anything
 * private before it is posted is the poster's duty. The verb refuses the
 * one class of it a program can see: a machine-local path (the home
 * directory, the checkout's absolute root, or a path the repository's
 * machine-local-path policy names; `local-review-privacy.ts`).
 */

/** What the verb needs: the pull request, the reviewer, the report's path and text, and HEAD. */
export interface LocalReviewRequest {
  readonly pr: number;
  readonly reviewer: string;
  readonly file: string;
  readonly report: string;
}

/** HEAD's commit, as git answers `rev-parse --verify HEAD^{commit}`. */
export type HeadCommitRead = () => Promise<GitCommandResult>;

/**
 * HEAD's commit in a checkout, asked of the git binary (or the injected
 * executor and path, as every git action takes them).
 *
 * @param seams - The git executor and binary, when injected.
 * @param cwd - The checkout.
 */
export function headCommitIn(
  seams: { readonly gitExecutor?: GitExecutor; readonly gitPath?: string },
  cwd: string,
): HeadCommitRead {
  const git = resolveGitContext(seams);
  return async () =>
    git.exec(git.file, ['rev-parse', '--verify', 'HEAD^{commit}'], { cwd, env: process.env });
}

/** The pull request as the verb decides on it: open or not, and its head. */
const headSchema = z.object({
  state: z.enum(['open', 'closed']),
  head: z.object({ sha: z.string().min(1) }),
});

/** The verdict lines a report may state, for the refusal that names them. */
const VERDICT_LINES = REVIEW_VERDICTS.map((verdict) => `"**Verdict**: ${verdict}"`).join(', ');

/** The commit HEAD names, or the failure naming what git answered. */
function headOf(read: GitCommandResult): Result<string, string> {
  const name = read.stdout.trim();
  return read.status === 0 && isFullCommit(name)
    ? ok(name)
    : err(
        `cannot read the commit HEAD names (git rev-parse exited ${String(read.status)}: ${printable(read.stderr.trim())}); run the verb in the checkout of the commit reviewed`,
      );
}

/** The comment's body, or the refusal naming what the report lacks. */
function composeLocalReview(
  request: LocalReviewRequest,
  commit: string,
  paths: MachineLocalPaths,
): Result<string, string> {
  const path = `--file ${printable(request.file)}`;
  if (request.report.trim() === '') {
    return err(`${path} is empty; the report is posted whole, so nothing would be posted`);
  }
  const machineLocal = machineLocalFault(request.report, paths);
  if (machineLocal !== undefined) {
    return err(
      `${path} contains ${machineLocal}: the report is posted whole on the pull request; write a path relative to the checkout, or ~ for the home directory`,
    );
  }
  if (request.report.includes('@')) {
    return err(
      `${path} contains an @: the report is posted whole, where an @name notifies a person or asks a review bot for a round; name no account, and write a scoped package or a doc tag without the sign`,
    );
  }
  const verdict = verdictOf(request.report);
  if ('refused' in verdict) {
    return err(
      `${path} ${verdict.refused}; the report ends with its one verdict line, one of ${VERDICT_LINES}, and no other line states a verdict`,
    );
  }
  const body = localReviewBody({ reviewer: request.reviewer, commit, report: request.report });
  const read = readLocalReviews({
    comments: [
      {
        id: 'composed',
        author: 'self',
        authorIsBot: true,
        body,
        createdAt: '',
        lastEdit: null,
        minimized: false,
      },
    ],
    commits: [commit],
    headRefOid: commit,
    account: 'self',
  });
  const [refusal] = read.refused;
  return refusal === undefined
    ? ok(body)
    : err(`${path} would not read back as a review of ${commit}: ${refusal.precondition}`);
}

/** Post the comment once the pull request is open and its head is the reviewed commit. */
async function postLocalReview(
  fetchImpl: GithubApiFetch,
  token: string,
  posting: {
    readonly repo: BotRepository;
    readonly pr: number;
    readonly commit: string;
    readonly body: string;
  },
): Promise<Result<Outcome<'local-review-posted'>, Error>> {
  const { repo, pr, commit, body } = posting;
  const read = await restJson(
    fetchImpl,
    token,
    {
      method: 'GET',
      path: `/repos/${repo.owner}/${repo.repoName}/pulls/${String(pr)}`,
      label: 'GET /repos/{owner}/{repo}/pulls/{n}',
    },
    200,
    headSchema,
  );
  if (!read.ok) {
    return read;
  }
  if (read.value.state !== 'open') {
    return ok(refused(`pull request #${String(pr)} is not open`));
  }
  if (read.value.head.sha !== commit) {
    return ok(
      refused(
        `HEAD here is ${commit}, but the head of pull request #${String(pr)} is ${printable(read.value.head.sha)}; a local review states the head it reviewed, so review the head, or push the commit reviewed`,
      ),
    );
  }
  const posted = await postIssueComment(fetchImpl, token, repo, pr, body);
  return posted.ok
    ? ok({
        kind: 'local-review-posted',
        pr,
        commit,
        commentId: posted.value.id,
        url: posted.value.url,
      })
    : posted;
}

/**
 * Prepare the verb before the mint: HEAD settled, the report checked and
 * composed; the write then reads the pull request and posts.
 *
 * @param request - The pull request, the reviewer, and the report as read.
 * @param context - The bot, whose repository the pull request is in, and the
 *   machine-local paths the report may not contain (`local-review-privacy.ts`).
 * @param headCommit - git's answer naming HEAD's commit.
 */
export async function localReviewPrepared(
  request: LocalReviewRequest,
  context: { readonly identity: BotIdentity; readonly paths: MachineLocalPaths },
  headCommit: HeadCommitRead,
): Promise<Prepared> {
  const { identity, paths } = context;
  const commit = headOf(await headCommit());
  if (!commit.ok) {
    return { kind: 'failed', exit: 1, message: commit.error };
  }
  const body = composeLocalReview(request, commit.value, paths);
  if (!body.ok) {
    return { kind: 'refused', reason: body.error };
  }
  const posting = { repo: identity, pr: request.pr, commit: commit.value, body: body.value };
  return {
    kind: 'ready',
    identity,
    write: (token, fetchImpl) => postLocalReview(fetchImpl, token, posting),
  };
}
