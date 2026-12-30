import { spawnSync } from 'node:child_process';

import { z } from 'zod';

import type { GithubApiFetch } from '../src/merge-bot/mint-installation-token';

import { GIT, git, refAt, SMOKE_TOKEN, type RetireRig } from './merge-bot-retire-fixture';

/**
 * GitHub, for the `merge-bot retire` smokes: a double of its documented
 * GraphQL contract, applied to the bare repository. The read answers the
 * bare ref, and the bare HEAD as the default branch with its tip;
 * `updateRefs` applies `afterOid` only when `beforeOid` matches, and answers
 * a generic error otherwise (the behaviour the `branch-retire` scope row's
 * live probe recorded). Its options depart from the contract on purpose, to
 * prove the command's fail-secure paths.
 */

/** One pull request of the repository, from one of its branches into another. */
export interface DoublePullRequest {
  readonly number: number;
  readonly state: 'OPEN' | 'CLOSED' | 'MERGED';
  readonly head: string;
  readonly base: string;
}

/** How the GitHub double departs from the documented contract, to prove the command's fail-secure paths. */
export interface GithubDoubleOptions {
  /** The branch's pull requests at each read; none unless told. Their kept heads are the bare repository's own refs. */
  readonly pullRequests?: () => readonly DoublePullRequest[];
  /** Runs when the token that deletes is minted, after every proof, before GitHub answers. */
  readonly onMint?: () => void;
  /** Runs when `updateRefs` arrives, before GitHub applies it: a push landing between the re-read and the swap. */
  readonly beforeUpdate?: () => void;
  /** Runs after `updateRefs` is applied, before GitHub answers: a writer re-creating the branch. */
  readonly afterUpdate?: () => void;
  /** `updateRefs` answers success and changes nothing, or deletes and then answers an error. */
  readonly updateRefs?: 'contract' | 'accepts-without-deleting' | 'errors-after-deleting';
  /** Answer the Nth GraphQL call (1-based), the reads of pull requests not counted, with a GraphQL error instead. */
  readonly failGraphqlCall?: number;
}

const ZERO_OID = '0'.repeat(40);
const GRAPHQL_ERROR = { errors: [{ message: 'Something went wrong while executing your query' }] };

const graphqlDocument = z.object({
  query: z.string(),
  variables: z.object({
    ref: z.string().default(''),
    branch: z.string().default(''),
    before: z.string().optional(),
    after: z.string().optional(),
  }),
});

/** The repository read: its id, its default branch and tip, and the asked ref, from the bare repository. */
function answerRead(rig: RetireRig, ref: string): unknown {
  const head = git(rig, rig.origin, 'symbolic-ref', 'HEAD');
  const headSha = refAt(rig, rig.origin, head);
  const current = refAt(rig, rig.origin, ref);
  return {
    data: {
      repository: {
        id: 'R_1',
        defaultBranchRef:
          headSha === undefined
            ? null
            : { name: head.replace('refs/heads/', ''), target: { oid: headSha } },
        ref: current === undefined ? null : { target: { oid: current } },
      },
    },
  };
}

/** One whole page: the pull requests from the branch, or the open ones into it. The repository is no fork. */
function answerPullRequests(
  rig: RetireRig,
  { query, variables }: z.infer<typeof graphqlDocument>,
  all: readonly DoublePullRequest[],
): unknown {
  const { branch } = variables;
  const head = git(rig, rig.origin, 'symbolic-ref', 'HEAD');
  const repository = {
    id: 'R_1',
    defaultBranchRef: {
      name: head.replace('refs/heads/', ''),
      target: { oid: refAt(rig, rig.origin, head) },
    },
  };
  if (query.includes('parent {')) {
    return { data: { repository: { ...repository, isFork: false, parent: null } } };
  }
  const nodes = query.includes('headRefName: $branch')
    ? all.filter((pull) => pull.head === branch)
    : all.filter((pull) => pull.base === branch && pull.state === 'OPEN');
  return {
    data: {
      repository: {
        ...repository,
        pullRequests: {
          totalCount: nodes.length,
          pageInfo: { hasNextPage: false, endCursor: null },
          nodes: nodes.map(({ number, state, head, base }) => ({
            number,
            state,
            headRefName: head,
            baseRefName: base,
            headRepository: { id: 'R_1' },
          })),
        },
      },
    },
  };
}

/** `updateRefs` with `beforeOid` and `afterOid`, applied to the bare repository as the options say. */
const UPDATED = { data: { updateRefs: { clientMutationId: null } } };

/** Apply `afterOid` to the bare repository, deleting the ref when it is all zeros. */
function applyUpdate(rig: RetireRig, ref: string, current: string, after: string): void {
  const update =
    after === ZERO_OID ? ['update-ref', '-d', ref, current] : ['update-ref', ref, after, current];
  spawnSync(GIT, update, { cwd: rig.origin, env: rig.env });
}

function answerUpdate(
  rig: RetireRig,
  variables: z.infer<typeof graphqlDocument>['variables'],
  options: GithubDoubleOptions,
): unknown {
  options.beforeUpdate?.();
  const { ref, before, after } = variables;
  const current = refAt(rig, rig.origin, ref);
  if (current === undefined || current !== before || after === undefined) {
    return GRAPHQL_ERROR;
  }
  if (options.updateRefs === 'accepts-without-deleting') {
    return UPDATED;
  }
  applyUpdate(rig, ref, current, after);
  options.afterUpdate?.();
  return options.updateRefs === 'errors-after-deleting' ? GRAPHQL_ERROR : UPDATED;
}

const reply = (status: number, body: unknown): ReturnType<GithubApiFetch> =>
  Promise.resolve({ status, json: () => Promise.resolve(body) });

/** `refs/pull/N/head` over REST, from the bare repository, or undefined for any other URL. */
function answerKeptHead(rig: RetireRig, url: string): ReturnType<GithubApiFetch> | undefined {
  const name = /\/git\/ref\/(pull\/\d+\/head)$/u.exec(url)?.[1];
  if (name === undefined) {
    return undefined;
  }
  const sha = refAt(rig, rig.origin, `refs/${name}`);
  return sha === undefined
    ? reply(404, { message: 'Not Found' })
    : reply(200, { ref: `refs/${name}`, object: { type: 'commit', sha } });
}

/** GraphQL over the bare repository; only the calls that read or delete the branch are counted. */
function graphqlAnswers(
  rig: RetireRig,
  options: GithubDoubleOptions,
): (body: string | undefined) => unknown {
  let calls = 0;
  return (body) => {
    const document = graphqlDocument.parse(JSON.parse(body ?? '{}'));
    if (document.query.includes('pullRequests(')) {
      return answerPullRequests(rig, document, options.pullRequests?.() ?? []);
    }
    calls += 1;
    if (calls === options.failGraphqlCall) {
      return GRAPHQL_ERROR;
    }
    return document.query.includes('updateRefs')
      ? answerUpdate(rig, document.variables, options)
      : answerRead(rig, document.variables.ref);
  };
}

/**
 * GitHub as a double of its contract, applied to the bare repository. It
 * records no calls: every smoke reads the refs git holds afterwards, and
 * `mints()` counts the tokens issued that can write, an external effect.
 */
export function fakeGithub(
  rig: RetireRig,
  options: GithubDoubleOptions = {},
): { readonly fetchImpl: GithubApiFetch; readonly mints: () => number } {
  let mints = 0;
  const answerGraphql = graphqlAnswers(rig, options);
  const fetchImpl: GithubApiFetch = (url, init) => {
    if (url.endsWith('/installation')) {
      return reply(200, { id: 55 });
    }
    if (url.endsWith('/access_tokens')) {
      if (init.body?.includes('write') === true) {
        mints += 1;
        options.onMint?.();
      }
      return reply(201, { token: SMOKE_TOKEN, expires_at: '2026-09-28T15:00:00Z' });
    }
    return answerKeptHead(rig, url) ?? reply(200, answerGraphql(init.body));
  };
  return { fetchImpl, mints: () => mints };
}
