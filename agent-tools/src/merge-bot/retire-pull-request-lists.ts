import { err, ok, type Result } from '@oaknational/result';
import { z } from 'zod';

import { isUrlSafeBranchName } from './branch-arg.js';
import { graphqlJson } from './github-graphql.js';
import type { GithubApiFetch } from './mint-installation-token.js';
import type { BotRepository } from './resolve-identity.js';
import { defaultBranchRefSchema } from './retire-github-api.js';
import type { DefaultBranchReading } from './retire-parse.js';

/**
 * The lists of pull requests `merge-bot retire` reads for a branch, each read
 * whole over GraphQL, so the branch name travels in a JSON body. All are read
 * through the bot identity's own repository, the parent's too.
 *
 * No answer is ever read as "none" unless GitHub gave it whole: errors, an
 * unknown shape, a node that is not what was asked for, a page that does not
 * lead on, more pages than {@link MAX_PAGES}, or a count that does not match
 * what was read is a failure, which stops the run.
 */

/** Pages of a hundred read for one list before the command gives up. */
const MAX_PAGES = 10;

/** The selection of one page of pull requests. */
const pageOf = (filter: string): string => `pullRequests(${filter}, first: 100, after: $after) {
      totalCount
      pageInfo { hasNextPage endCursor }
      nodes { number state headRefName baseRefName headRepository { id } }
    }`;

/** A query over the bot's repository; its default branch is read with every list. */
const listQuery = (selection: string): string =>
  `query($owner: String!, $name: String!, $branch: String!, $after: String) {
  repository(owner: $owner, name: $name) {
    id
    defaultBranchRef { name target { oid } }
    ${selection}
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

/** One pull request as GitHub lists it. */
export type PullRequestNode = z.output<typeof nodeSchema>;

const connectionSchema = z.object({
  totalCount: z.int().nonnegative(),
  pageInfo: z.object({ hasNextPage: z.boolean(), endCursor: z.string().nullable() }),
  nodes: z.array(nodeSchema),
});

/** One page of a list, with the repository it was read through. */
interface RepositoryPage {
  readonly id: string;
  readonly defaultBranchRef: DefaultBranchReading | undefined;
  readonly pullRequests: z.output<typeof connectionSchema>;
}

const repositoryFields = { id: z.string().min(1), defaultBranchRef: defaultBranchRefSchema };

/** The list of a repository that has no parent. */
const NO_PARENT: z.output<typeof connectionSchema> = {
  totalCount: 0,
  pageInfo: { hasNextPage: false, endCursor: null },
  nodes: [],
};

const ownRepository = z.object({ ...repositoryFields, pullRequests: connectionSchema });

/** The list of the parent. A fork whose parent GitHub does not give is no answer; no fork has none. */
const parentRepository = z
  .object({
    ...repositoryFields,
    isFork: z.boolean(),
    parent: z.object({ pullRequests: connectionSchema }).nullable(),
  })
  .refine(({ isFork, parent }) => !isFork || parent !== null, 'the parent of a fork')
  .transform(({ id, defaultBranchRef, parent }) => ({
    id,
    defaultBranchRef,
    pullRequests: parent?.pullRequests ?? NO_PARENT,
  }));

/** A whole answer over one repository shape. */
const answerOf = (repository: z.ZodType<RepositoryPage>) =>
  z.object({
    // An `errors` of any shape beside the data makes the answer partial.
    errors: z.undefined().optional(),
    data: z.object({ repository }),
  });

/** One of the three lists, the shape of its answer, and the test every node GitHub returns for it must meet. */
interface ListKind {
  readonly label: string;
  readonly query: string;
  readonly schema: ReturnType<typeof answerOf>;
  readonly asked: (node: PullRequestNode, branch: string) => boolean;
}

/** Every pull request from the branch, in any state. */
export const FROM_BRANCH: ListKind = {
  label: 'the read of the pull requests from the branch',
  query: listQuery(pageOf('headRefName: $branch, states: [OPEN, CLOSED, MERGED]')),
  schema: answerOf(ownRepository),
  asked: (node, branch) => node.headRefName === branch,
};

/** The open ones into it. */
export const INTO_BRANCH: ListKind = {
  label: 'the read of the open pull requests into the branch',
  query: listQuery(pageOf('baseRefName: $branch, states: [OPEN]')),
  schema: answerOf(ownRepository),
  asked: (node, branch) => node.baseRefName === branch && node.state === 'OPEN',
};

/** The open ones in the repository that the bot's is a fork of, with the branch's name as their head. */
export const INTO_PARENT: ListKind = {
  label: 'the read of the open pull requests in the parent repository',
  query: listQuery(`isFork parent { ${pageOf('headRefName: $branch, states: [OPEN]')} }`),
  schema: answerOf(parentRepository),
  asked: (node, branch) => node.headRefName === branch && node.state === 'OPEN',
};

/** GitHub, the token for it, and the branch whose pull requests are read. */
export interface PullRequestSource {
  readonly fetchImpl: GithubApiFetch;
  readonly token: string;
  readonly repo: BotRepository;
  readonly branch: string;
}

/** One list, whole, with the repository it was read through. */
export interface WholeList {
  readonly repositoryId: string;
  readonly defaultBranch: DefaultBranchReading | undefined;
  readonly nodes: readonly PullRequestNode[];
}

/** The list once its last page is in, or why what was read is not the whole of it. */
function wholeList(
  kind: ListKind,
  branch: string,
  repository: RepositoryPage,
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
        defaultBranch: repository.defaultBranchRef,
        nodes: read,
      })
    : err(
        new Error(
          `${kind.label} gave ${String(read.length)} of the ${String(totalCount)} that GitHub counts`,
        ),
      );
}

/** Read every page of one list. */
export async function readList(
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
      kind.schema,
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
