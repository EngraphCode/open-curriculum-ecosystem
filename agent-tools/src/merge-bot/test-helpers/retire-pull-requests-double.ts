import type { GithubApiFetch } from '../mint-installation-token.js';
import type { DefaultBranchReading } from '../retire-parse.js';
import type { PullRequestReadings } from '../retire-proof.js';

/**
 * GitHub for the `merge-bot retire` tests: the reads of a branch's pull
 * requests answered from a table, by what each asks for, and every other
 * call with one constant answer. It records no call.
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

/** How a page may fall short of the whole list. */
interface PageFields {
  readonly totalCount?: number;
  readonly next?: string;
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
  return { data: { repository: { ...REPOSITORY, pullRequests: connection(nodes, page) } } };
}

/** One page of the open pull requests in the parent repository. */
export function parentPage(
  nodes: readonly unknown[],
  page: PageFields = {},
): { readonly data: unknown } {
  const parent = { pullRequests: connection(nodes, page) };
  return { data: { repository: { ...REPOSITORY, isFork: true, parent } } };
}

/** What GitHub answers of a parent when the repository names none. */
export const parentless = (isFork: boolean): { readonly data: unknown } => ({
  data: { repository: { ...REPOSITORY, isFork, parent: null } },
});

/** The readings of a branch that no pull request names. */
export function noPullRequests(defaultBranch: DefaultBranchReading): PullRequestReadings {
  return { repositoryId: 'R_1', defaultBranch, heads: [], openInto: [], parentHeads: [] };
}

/** What GitHub answers about the branch's pull requests; what is left out is an empty list, or a missing ref. */
export interface PullRequestAnswers {
  /** The first page of those from the branch. */
  readonly from?: unknown;
  /** Its further pages, by the cursor asked for. */
  readonly further?: ReadonlyMap<string, unknown>;
  /** The list of the open ones into it. */
  readonly into?: unknown;
  /** The list of the open ones in the parent; a repository that is no fork unless told. */
  readonly parent?: unknown;
  /** `refs/pull/N/head`, by N. */
  readonly kept?: ReadonlyMap<string, string>;
}

const reply = (status: number, body: unknown): ReturnType<GithubApiFetch> =>
  Promise.resolve({ status, json: () => Promise.resolve(body) });

function keptAnswer(number: string, sha: string | undefined): ReturnType<GithubApiFetch> {
  return sha === undefined
    ? reply(404, { message: 'Not Found' })
    : reply(200, { ref: `refs/pull/${number}/head`, object: { type: 'commit', sha } });
}

function fromAnswer(body: string, answers: PullRequestAnswers): unknown {
  const cursor = /"after":"([^"]*)"/u.exec(body)?.[1];
  return cursor === undefined ? (answers.from ?? pullPage([])) : answers.further?.get(cursor);
}

/** The answer to one GraphQL body: a list by what it asks for, and `graphql` for any other. */
function graphqlAnswer(body: string, graphql: unknown, answers: PullRequestAnswers): unknown {
  if (body.includes('parent {')) {
    return answers.parent ?? parentless(false);
  }
  if (body.includes('baseRefName: $branch')) {
    return answers.into ?? pullPage([]);
  }
  return body.includes('headRefName: $branch') ? fromAnswer(body, answers) : graphql;
}

/** GitHub: the pull requests from `answers`, and every other call, all GraphQL, with `graphql`. */
export function githubAnswering(
  graphql: unknown,
  answers: PullRequestAnswers = {},
): GithubApiFetch {
  return (url, init) => {
    const number = /\/git\/ref\/pull\/(\d+)\/head$/u.exec(url)?.[1];
    return number === undefined
      ? reply(200, graphqlAnswer(init.body ?? '', graphql, answers))
      : keptAnswer(number, answers.kept?.get(number));
  };
}
