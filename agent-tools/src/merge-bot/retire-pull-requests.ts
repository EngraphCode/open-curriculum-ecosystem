import { err, ok, type Result } from '@oaknational/result';
import { z } from 'zod';

import { isUrlSafeBranchName } from './branch-arg.js';
import { graphqlJson } from './github-graphql.js';
import { restJson } from './github-rest.js';
import type { GithubApiFetch } from './mint-installation-token.js';
import type { BotRepository } from './resolve-identity.js';
import type { HeadPullRequest, PullRequestReadings } from './retire-proof.js';

/**
 * The retire command's reads of a branch's pull requests, in the bot
 * identity's own repository. The lists are GraphQL, so the branch name
 * travels in a JSON body. `refs/pull/N/head` is read over REST: on
 * 2026-12-30 GraphQL's `ref(qualifiedName:)` answered null for such a ref
 * while REST's `git/ref/pull/N/head` answered it.
 *
 * No answer is ever read as "none" unless GitHub gave it whole: errors, an
 * unknown shape, a node that is not what was asked for, a page that does not
 * lead on, more pages than {@link MAX_PAGES}, or a count that does not match
 * what was read is a failure, which stops the run.
 */

/** Pages of a hundred read for one list before the command gives up. */
const MAX_PAGES = 10;

const listQuery = (filter: string): string =>
  `query($owner: String!, $name: String!, $branch: String!, $after: String) {
  repository(owner: $owner, name: $name) {
    id
    defaultBranchRef { name }
    pullRequests(${filter}, first: 100, after: $after) {
      totalCount
      pageInfo { hasNextPage endCursor }
      nodes { number state headRefName baseRefName headRepository { id } }
    }
  }
}`;

const nodeSchema = z.object({
  number: z.int().positive(),
  state: z.enum(['OPEN', 'CLOSED', 'MERGED']),
  headRefName: z.string().min(1),
  // Printed in a report, so held to the names this command prints.
  baseRefName: z.string().refine(isUrlSafeBranchName, 'a base branch name this command handles'),
  headRepository: z.object({ id: z.string().min(1) }).nullable(),
});

type PullRequestNode = z.output<typeof nodeSchema>;

const pageSchema = z.object({
  // An `errors` of any shape beside the data makes the answer partial.
  errors: z.undefined().optional(),
  data: z.object({
    repository: z.object({
      id: z.string().min(1),
      defaultBranchRef: z.object({ name: z.string().min(1) }).nullable(),
      pullRequests: z.object({
        totalCount: z.int().nonnegative(),
        pageInfo: z.object({ hasNextPage: z.boolean(), endCursor: z.string().nullable() }),
        nodes: z.array(nodeSchema),
      }),
    }),
  }),
});

/** One of the two lists, and the test every node GitHub returns for it must meet. */
interface ListKind {
  readonly label: string;
  readonly query: string;
  readonly asked: (node: PullRequestNode, branch: string) => boolean;
}

const FROM_BRANCH: ListKind = {
  label: 'the read of the pull requests from the branch',
  query: listQuery('headRefName: $branch, states: [OPEN, CLOSED, MERGED]'),
  asked: (node, branch) => node.headRefName === branch,
};

const INTO_BRANCH: ListKind = {
  label: 'the read of the open pull requests into the branch',
  query: listQuery('baseRefName: $branch, states: [OPEN]'),
  asked: (node, branch) => node.baseRefName === branch && node.state === 'OPEN',
};

/** GitHub, the token for it, and the branch whose pull requests are read. */
export interface PullRequestSource {
  readonly fetchImpl: GithubApiFetch;
  readonly token: string;
  readonly repo: BotRepository;
  readonly branch: string;
}

interface WholeList {
  readonly repositoryId: string;
  readonly defaultBranch: string | undefined;
  readonly nodes: readonly PullRequestNode[];
}

/** The list once its last page is in, or why what was read is not the whole of it. */
function wholeList(
  kind: ListKind,
  branch: string,
  repository: z.output<typeof pageSchema>['data']['repository'],
  nodes: ReadonlyMap<number, PullRequestNode>,
): Result<WholeList, Error> {
  const read = [...nodes.values()];
  if (!read.every((node) => kind.asked(node, branch))) {
    return err(new Error(`${kind.label} answered a pull request that was not asked for`));
  }
  const { totalCount } = repository.pullRequests;
  return read.length === totalCount
    ? ok({
        repositoryId: repository.id,
        defaultBranch: repository.defaultBranchRef?.name,
        nodes: read,
      })
    : err(
        new Error(
          `${kind.label} gave ${String(read.length)} of the ${String(totalCount)} that GitHub counts`,
        ),
      );
}

/** Read every page of one list. */
async function readList(
  source: PullRequestSource,
  kind: ListKind,
): Promise<Result<WholeList, Error>> {
  const { fetchImpl, token, repo, branch } = source;
  const nodes = new Map<number, PullRequestNode>();
  let after: string | undefined;
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const variables = { owner: repo.owner, name: repo.repoName, branch };
    const answer = await graphqlJson(
      fetchImpl,
      token,
      kind.label,
      { query: kind.query, variables: after === undefined ? variables : { ...variables, after } },
      pageSchema,
    );
    if (!answer.ok) {
      return answer;
    }
    const { repository } = answer.value.data;
    for (const node of repository.pullRequests.nodes) {
      nodes.set(node.number, node);
    }
    const { hasNextPage, endCursor } = repository.pullRequests.pageInfo;
    if (!hasNextPage) {
      return wholeList(kind, branch, repository, nodes);
    }
    if (endCursor === null) {
      return err(new Error(`${kind.label} has a further page and no cursor for it`));
    }
    after = endCursor;
  }
  return err(new Error(`${kind.label} has more than ${String(MAX_PAGES)} pages`));
}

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

function headRepositoryOf(
  node: PullRequestNode,
  repositoryId: string,
): HeadPullRequest['headRepository'] {
  if (node.headRepository === null) {
    return 'unknown';
  }
  return node.headRepository.id === repositoryId ? 'same' : 'other';
}

/**
 * Read a branch's pull requests: every one from it, the open ones into it,
 * and `refs/pull/N/head` of each finished one of the same repository whose
 * number `refWanted` accepts.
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
  const heads: HeadPullRequest[] = [];
  for (const node of from.value.nodes) {
    const { number, state, baseRefName: base } = node;
    const headRepository = headRepositoryOf(node, from.value.repositoryId);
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
  return ok({
    defaultBranch: from.value.defaultBranch,
    heads,
    openInto: into.value.nodes.map((node) => node.number),
  });
}
