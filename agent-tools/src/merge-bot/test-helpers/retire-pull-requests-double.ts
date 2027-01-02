import { z } from 'zod';

import type { GithubApiFetch } from '../mint-installation-token.js';
import type { DefaultBranchReading } from '../retire-parse.js';
import type { PullRequestReadings } from '../retire-proof.js';

/**
 * GitHub for the `merge-bot retire` tests: the reads of a branch's pull
 * requests looked up in a fixed table, by the address, the filter and the
 * cursor of the request, and every other call given one constant answer. It
 * records no call.
 */

/** The fields a case may give a listed pull request, beyond its number. */
interface PullFields {
  readonly state?: string;
  readonly headRefName?: string;
  readonly baseRefName?: string;
  readonly headRepository?: { readonly id: string } | null;
}

/** One pull request as GitHub lists it: closed without a merge, from `feat/x` in the bot's repository, unless told. */
export function pullNode(number: number, fields: PullFields = {}): unknown {
  return {
    number,
    state: 'CLOSED',
    headRefName: 'feat/x',
    baseRefName: 'main',
    headRepository: { id: 'R_1' },
    ...fields,
  };
}

/** How a page may fall short of the whole list, or name another repository or default branch. */
interface PageFields {
  readonly totalCount?: number;
  readonly next?: string;
  readonly repository?: Partial<typeof REPOSITORY>;
}

/** The bot's repository as every list names it: its id, and its default branch with its tip. */
const REPOSITORY = {
  id: 'R_1',
  defaultBranchRef: { name: 'main', target: { oid: '1'.repeat(40) } },
};

const connection = (nodes: readonly unknown[], page: PageFields): unknown => ({
  totalCount: page.totalCount ?? nodes.length,
  pageInfo: { hasNextPage: page.next !== undefined, endCursor: page.next ?? null },
  nodes,
});

/** One page of a pull request list: the whole list, unless told otherwise. */
export function pullPage(
  nodes: readonly unknown[],
  page: PageFields = {},
): { readonly data: unknown } {
  return {
    data: {
      repository: { ...REPOSITORY, ...page.repository, pullRequests: connection(nodes, page) },
    },
  };
}

/** One page of the open pull requests in the parent repository. */
export function parentPage(
  nodes: readonly unknown[],
  page: PageFields = {},
): { readonly data: unknown } {
  const parent = { pullRequests: connection(nodes, page) };
  return { data: { repository: { ...REPOSITORY, ...page.repository, isFork: true, parent } } };
}

/** What GitHub answers of a parent when the repository names none. */
export const parentless = (isFork: boolean): { readonly data: unknown } => ({
  data: { repository: { ...REPOSITORY, isFork, parent: null } },
});

/** The readings of a branch that no pull request names. */
export function noPullRequests(defaultBranch: DefaultBranchReading): PullRequestReadings {
  return { repositoryId: 'R_1', defaultBranch, heads: [], openInto: [], parentHeads: [] };
}

/** One answer of GitHub: its status and its body. */
export interface Reply {
  readonly status: number;
  readonly body: unknown;
}

/** The entry of `kept` for a pull request whose `refs/pull/N/head` is the commit `sha`. */
export function keptHead(number: number, sha: string): readonly [number, Reply] {
  const ref = `refs/pull/${String(number)}/head`;
  return [number, { status: 200, body: { ref, object: { type: 'commit', sha } } }];
}

/** What GitHub answers about the branch's pull requests; a list left out is empty. */
export interface PullRequestAnswers {
  /** The first page of those from the branch. */
  readonly from?: unknown;
  /** Its further pages, by the cursor asked for. */
  readonly further?: ReadonlyMap<string, unknown>;
  /** The list of the open ones into it. */
  readonly into?: unknown;
  /** The list of the open ones in the parent; a repository that is no fork unless told. */
  readonly parent?: unknown;
  /** The answer to the read of `refs/pull/N/head`, by N. */
  readonly kept?: ReadonlyMap<number, Reply>;
}

const API = 'https://api.github.com';

const requestSchema = z.object({
  query: z.string().optional(),
  variables: z.object({ after: z.string().optional() }).optional(),
});

/**
 * The filter of each list, written out here and not taken from the product: a
 * product query that filters by another field or state then misses its answer.
 */
const FILTERS = {
  from: 'headRefName: $branch, states: [OPEN, CLOSED, MERGED]',
  into: 'baseRefName: $branch, states: [OPEN]',
  parent: 'parent { pullRequests(headRefName: $branch, states: [OPEN]',
} as const;

/** The filter that a query holds, if it is one of the three. */
const filterOf = (query = ''): string | undefined =>
  [FILTERS.from, FILTERS.into, FILTERS.parent].find((filter) => query.includes(filter));

/** What tells one request from another: its address, its filter and its cursor. */
const keyOf = (url: string, filter?: string, after?: string): string =>
  JSON.stringify([url, filter, after]);

/** Every request the table answers, by its key. */
function tableOf(answers: PullRequestAnswers): ReadonlyMap<string, Reply> {
  const { from = pullPage([]), into = pullPage([]), parent = parentless(false) } = answers;
  const list = (filter: string, body: unknown, after?: string): [string, Reply] => [
    keyOf(`${API}/graphql`, filter, after),
    { status: 200, body },
  ];
  return new Map([
    list(FILTERS.from, from),
    list(FILTERS.into, into),
    list(FILTERS.parent, parent),
    ...[...(answers.further ?? [])].map(([after, body]) => list(FILTERS.from, body, after)),
    ...[...(answers.kept ?? [])].map(([number, reply]): [string, Reply] => [
      keyOf(`${API}/repos/acme/widgets/git/ref/pull/${String(number)}/head`),
      reply,
    ]),
  ]);
}

/** GitHub: the pull requests from `answers`, and every other call with `graphql`, which is no kept head. */
export function githubAnswering(
  graphql: unknown,
  answers: PullRequestAnswers = {},
): GithubApiFetch {
  const table = tableOf(answers);
  return (url, init) => {
    const { query, variables } = requestSchema.parse(JSON.parse(init.body ?? '{}'));
    const { status, body } = table.get(keyOf(url, filterOf(query), variables?.after)) ?? {
      status: 200,
      body: graphql,
    };
    return Promise.resolve({ status, json: () => Promise.resolve(body) });
  };
}
