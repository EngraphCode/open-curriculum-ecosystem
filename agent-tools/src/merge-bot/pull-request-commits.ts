import { err, ok, type Result } from '@oaknational/result';
import { z } from 'zod';

import { restJson } from './github-rest.js';
import type { GithubApiFetch } from './mint-installation-token.js';
import type { BotRepository } from './resolve-identity.js';

/**
 * Whether a commit is one of a pull request's, by GitHub's own listing of
 * them. GitHub cuts that listing short on a long pull request (250 commits,
 * https://docs.github.com/en/rest/pulls/pulls#list-commits-on-a-pull-request),
 * so an absence is an answer only where the listing held as many commits as
 * the pull request says it has.
 */

/** The most commits GitHub gives on one page. */
const PER_PAGE = 100;

const commitsSchema = z.array(z.object({ sha: z.string().min(1) }));

/** The pull request asked about, and how many commits it says it has. */
interface CountedPullRequest {
  readonly repo: BotRepository;
  readonly pr: number;
  readonly commitCount: number;
}

/**
 * Whether the pull request holds the commit.
 *
 * @returns True or false where the listing shows it; a failure where a page
 *   could not be read, or where the commit is not in a listing cut short.
 */
export async function pullRequestHolds(
  fetchImpl: GithubApiFetch,
  token: string,
  pull: CountedPullRequest,
  commit: string,
): Promise<Result<boolean, Error>> {
  const { repo, pr, commitCount } = pull;
  let listed = 0;
  let more = true;
  for (let page = 1; more; page += 1) {
    const read = await restJson(
      fetchImpl,
      token,
      {
        method: 'GET',
        path: `/repos/${repo.owner}/${repo.repoName}/pulls/${String(pr)}/commits?per_page=${String(PER_PAGE)}&page=${String(page)}`,
        label: 'GET /repos/{owner}/{repo}/pulls/{n}/commits',
      },
      200,
      commitsSchema,
    );
    if (!read.ok) {
      return read;
    }
    if (read.value.some(({ sha }) => sha === commit)) {
      return ok(true);
    }
    listed += read.value.length;
    more = read.value.length === PER_PAGE && listed < commitCount;
  }
  return listed < commitCount
    ? err(
        new Error(
          `cannot show whether ${commit} is in pull request #${String(pr)}: GitHub listed ${String(listed)} of its ${String(commitCount)} commits, and it is not among them; nothing was posted`,
        ),
      )
    : ok(false);
}
