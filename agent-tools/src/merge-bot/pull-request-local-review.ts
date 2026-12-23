import { err, ok, type Result } from '@oaknational/result';
import { z } from 'zod';

import { localReviewBody, REVIEW_VERDICTS, verdictOf } from '../pr-watch/local-review-format.js';
import { readLocalReviews } from '../pr-watch/local-reviews.js';
import { printable } from '../pr-watch/printable.js';
import { restJson } from './github-rest.js';
import type { GithubApiFetch } from './mint-installation-token.js';
import { machineLocalFault, type MachineLocalPaths } from './local-review-privacy.js';
import { pullRequestHolds } from './pull-request-commits.js';
import type { Prepared } from './pull-request-prepared.js';
import { postIssueComment, refused, type Outcome } from './pull-request-github.js';
import type { BotIdentity, BotRepository } from './resolve-identity.js';

/**
 * The `local-review` verb: a reviewer's report, run off GitHub, posted on
 * the pull request as the bot, under the fixed head the merge tool reads as
 * a local review leg (`pr-watch/local-review-format.ts`).
 *
 * The commit the comment states is the one the poster names as read. The
 * verb never takes it from the checkout, whose HEAD may have moved since the
 * reading, and it cannot check that the reviewer read it. Everything that can
 * refuse without GitHub is settled before the mint: the report is not empty, holds
 * no machine-local path, names
 * no account (`@` is live on GitHub, and a review bot's trigger phrase asks
 * it for a round), ends with its one verdict line from the closed set by
 * the reading's own grammar (`verdictOf`), and the
 * comment composed from it reads back, by the reading's own parse, as a
 * review of that commit (so a report that quotes a second reviewed-commit
 * line is refused here, not on the pull request). After the mint it reads
 * the pull request and refuses, posting nothing, when it is not open or the
 * commit is not one of its commits (`pull-request-commits.ts`). A review of
 * an earlier commit is posted as that; whether it counts for the head is the
 * reading's question (`pr-watch/local-review-legs.ts`).
 *
 * The report goes on the pull request whole, so reading it for anything
 * private before it is posted is the poster's duty. The verb refuses the
 * one class of it a program can see: a machine-local path (the home
 * directory, the checkout's absolute root, or a path the repository's
 * machine-local-path policy names; `local-review-privacy.ts`).
 */

/** What the verb needs: the pull request, the reviewer, the commit read, and the report's path and text. */
export interface LocalReviewRequest {
  readonly pr: number;
  readonly reviewer: string;
  /** The full sha of the commit the reviewer read. */
  readonly commit: string;
  readonly file: string;
  readonly report: string;
}

/** The pull request as the verb decides on it: open or not, its head, and how many commits it has. */
const pullSchema = z.object({
  state: z.enum(['open', 'closed']),
  commits: z.number().int().nonnegative(),
  head: z.object({ sha: z.string().min(1) }),
});

/** The verdict lines a report may state, for the refusal that names them. */
const VERDICT_LINES = REVIEW_VERDICTS.map((verdict) => `"**Verdict**: ${verdict}"`).join(', ');

/** The comment's body, or the refusal naming what the report lacks. */
function composeLocalReview(
  request: LocalReviewRequest,
  paths: MachineLocalPaths,
): Result<string, string> {
  const { commit } = request;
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

/** Read the pull request the review is for. */
function readPull(
  fetchImpl: GithubApiFetch,
  token: string,
  repo: BotRepository,
  pr: number,
): Promise<Result<z.infer<typeof pullSchema>, Error>> {
  return restJson(
    fetchImpl,
    token,
    {
      method: 'GET',
      path: `/repos/${repo.owner}/${repo.repoName}/pulls/${String(pr)}`,
      label: 'GET /repos/{owner}/{repo}/pulls/{n}',
    },
    200,
    pullSchema,
  );
}

/** Whether the pull request holds the commit: its head at once, any other by GitHub's listing. */
async function commitHeld(
  fetchImpl: GithubApiFetch,
  token: string,
  asked: {
    readonly repo: BotRepository;
    readonly pr: number;
    readonly commit: string;
    readonly pull: z.infer<typeof pullSchema>;
  },
): Promise<Result<boolean, Error>> {
  const { repo, pr, commit, pull } = asked;
  return pull.head.sha === commit
    ? ok(true)
    : pullRequestHolds(fetchImpl, token, { repo, pr, commitCount: pull.commits }, commit);
}

/** Post the comment once the pull request is open and holds the reviewed commit. */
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
  const read = await readPull(fetchImpl, token, repo, pr);
  if (!read.ok) {
    return read;
  }
  if (read.value.state !== 'open') {
    return ok(refused(`pull request #${String(pr)} is not open`));
  }
  const head = read.value.head.sha;
  const held = await commitHeld(fetchImpl, token, { repo, pr, commit, pull: read.value });
  if (!held.ok) {
    return held;
  }
  if (!held.value) {
    return ok(
      refused(
        `${commit} is not a commit of pull request #${String(pr)}, whose head is ${printable(head)}; --commit names the commit the reviewer read, so push it, or review one the pull request holds`,
      ),
    );
  }
  const posted = await postIssueComment(fetchImpl, token, repo, pr, body);
  return posted.ok
    ? ok({
        kind: 'local-review-posted',
        pr,
        commit,
        head,
        commentId: posted.value.id,
        url: posted.value.url,
      })
    : posted;
}

/**
 * Prepare the verb before the mint: the report checked and composed; the
 * write then reads the pull request and posts.
 *
 * @param request - The pull request, the reviewer, the commit read, and the report as read.
 * @param context - The bot, whose repository the pull request is in, and the
 *   machine-local paths the report may not contain (`local-review-privacy.ts`).
 */
export function localReviewPrepared(
  request: LocalReviewRequest,
  context: { readonly identity: BotIdentity; readonly paths: MachineLocalPaths },
): Prepared {
  const { identity, paths } = context;
  const body = composeLocalReview(request, paths);
  if (!body.ok) {
    return { kind: 'refused', reason: body.error };
  }
  const posting = { repo: identity, pr: request.pr, commit: request.commit, body: body.value };
  return {
    kind: 'ready',
    identity,
    write: (token, fetchImpl) => postLocalReview(fetchImpl, token, posting),
  };
}
