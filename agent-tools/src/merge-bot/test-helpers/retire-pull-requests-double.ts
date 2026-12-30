import type { GithubApiFetch } from '../mint-installation-token.js';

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

/** One page of a pull request list: the whole list, unless told otherwise. */
export function pullPage(
  nodes: readonly unknown[],
  page: { readonly totalCount?: number; readonly next?: string } = {},
): { readonly data: unknown } {
  return {
    data: {
      repository: {
        id: 'R_1',
        defaultBranchRef: { name: 'main' },
        pullRequests: {
          totalCount: page.totalCount ?? nodes.length,
          pageInfo: { hasNextPage: page.next !== undefined, endCursor: page.next ?? null },
          nodes,
        },
      },
    },
  };
}

/** What GitHub answers about the branch's pull requests; what is left out is an empty list, or a missing ref. */
export interface PullRequestAnswers {
  /** The first page of those from the branch. */
  readonly from?: unknown;
  /** Its further pages, by the cursor asked for. */
  readonly further?: ReadonlyMap<string, unknown>;
  /** The list of the open ones into it. */
  readonly into?: unknown;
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

/** GitHub: the pull requests from `answers`, and every other call, all GraphQL, with `graphql`. */
export function githubAnswering(
  graphql: unknown,
  answers: PullRequestAnswers = {},
): GithubApiFetch {
  return (url, init) => {
    const number = /\/git\/ref\/pull\/(\d+)\/head$/u.exec(url)?.[1];
    if (number !== undefined) {
      return keptAnswer(number, answers.kept?.get(number));
    }
    const body = init.body ?? '';
    if (body.includes('baseRefName: $branch')) {
      return reply(200, answers.into ?? pullPage([]));
    }
    return reply(200, body.includes('headRefName: $branch') ? fromAnswer(body, answers) : graphql);
  };
}
