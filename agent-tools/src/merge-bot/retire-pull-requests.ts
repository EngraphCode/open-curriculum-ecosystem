import { err, ok, type Result } from '@oaknational/result';
import { z } from 'zod';

import { restJson } from './github-rest.js';
import type { HeadPullRequest, PullRequestReadings } from './retire-proof.js';
import {
  FROM_BRANCH,
  INTO_BRANCH,
  INTO_PARENT,
  readList,
  type PullRequestNode,
  type PullRequestSource,
  type WholeList,
} from './retire-pull-request-lists.js';

/**
 * The retire command's reads of a branch's pull requests, in the bot
 * identity's own repository and in the parent it is a fork of. The lists are
 * `retire-pull-request-lists.ts`, each whole or a failure. `refs/pull/N/head`
 * is read over REST: on 2026-12-30 GraphQL's `ref(qualifiedName:)` answered
 * null for such a ref while REST's `git/ref/pull/N/head` answered it.
 */

/** Read `refs/pull/N/head` itself. A finished pull request always has one, so its absence is a failure too. */
async function readKeptHead(
  source: PullRequestSource,
  number: number,
): Promise<Result<string, Error>> {
  const { fetchImpl, token, repo } = source;
  const name = `pull/${String(number)}/head`;
  const read = await restJson(
    fetchImpl,
    token,
    {
      method: 'GET',
      path: `/repos/${repo.owner}/${repo.repoName}/git/ref/${name}`,
      label: `the read of refs/${name}`,
    },
    200,
    z.object({
      ref: z.literal(`refs/${name}`),
      object: z.object({ type: z.literal('commit'), sha: z.string().regex(/^[0-9a-f]{40}$/) }),
    }),
  );
  return read.ok ? ok(read.value.object.sha) : read;
}

/** Whether a pull request's head is in the bot's repository, in another, or in one GitHub does not name. */
function headRepositoryOf(
  node: PullRequestNode,
  repositoryId: string,
): HeadPullRequest['headRepository'] {
  if (node.headRepository === null) {
    return 'unknown';
  }
  return node.headRepository.id === repositoryId ? 'same' : 'other';
}

/** The pull requests from the branch, each finished one of the same repository with its kept head where wanted. */
async function readHeads(
  source: PullRequestSource,
  from: WholeList,
  refWanted: (number: number) => boolean,
): Promise<Result<readonly HeadPullRequest[], Error>> {
  const heads: HeadPullRequest[] = [];
  for (const node of from.nodes) {
    const { number, state, baseRefName: base } = node;
    const headRepository = headRepositoryOf(node, from.repositoryId);
    let keptHead: string | undefined;
    if (state !== 'OPEN' && headRepository === 'same' && refWanted(number)) {
      const read = await readKeptHead(source, number);
      if (!read.ok) {
        return read;
      }
      keptHead = read.value;
    }
    heads.push({ number, state, base, headRepository, keptHead });
  }
  return ok(heads);
}

/**
 * Read a branch's pull requests: every one from it, the open ones into it,
 * the open ones from it into the parent repository, and `refs/pull/N/head` of
 * each finished one of the same repository whose number `refWanted` accepts.
 * The default branch is the one read with the last list.
 */
export async function readPullRequests(
  source: PullRequestSource,
  refWanted: (number: number) => boolean,
): Promise<Result<PullRequestReadings, Error>> {
  const from = await readList(source, FROM_BRANCH);
  if (!from.ok) {
    return from;
  }
  const into = await readList(source, INTO_BRANCH);
  if (!into.ok) {
    return into;
  }
  const parent = await readList(source, INTO_PARENT);
  if (!parent.ok) {
    return parent;
  }
  const { repositoryId } = from.value;
  if ([into, parent].some((list) => list.value.repositoryId !== repositoryId)) {
    return err(new Error('the reads of the pull requests answered from different repositories'));
  }
  const heads = await readHeads(source, from.value, refWanted);
  return heads.ok
    ? ok({
        repositoryId,
        defaultBranch: parent.value.defaultBranch,
        heads: heads.value,
        openInto: into.value.nodes.map((node) => node.number),
        parentHeads: parent.value.nodes.map((node) => ({
          number: node.number,
          headRepository: headRepositoryOf(node, repositoryId),
        })),
      })
    : heads;
}
