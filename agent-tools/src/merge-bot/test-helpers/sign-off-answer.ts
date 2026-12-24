import type { GithubApiFetch } from '../mint-installation-token.js';
import { SETTLED_HEAD_OID } from './pr-state-reading.js';

/**
 * GitHub's answer to the merge door's reading of the sign-off class. By
 * default an open pull request that states class A, which the door lets by,
 * so that a suite about something else says nothing of it.
 */

/** Where the door asks for it. */
export const SIGN_OFF_URL = 'https://api.github.com/graphql';

interface SignOffAnswer {
  readonly state?: string;
  readonly body?: string;
  /** The code-owners file of the default branch; null where there is none. */
  readonly codeOwners?: string | null;
  /** The latest approval, change request or dismissal of each reviewer. */
  readonly reviews?: readonly {
    readonly login: string;
    readonly state: string;
    readonly commit: string;
  }[];
}

export function signOffAnswer(answer: SignOffAnswer = {}): unknown {
  const { codeOwners = '* @the-owner\n/apps/ @the-owner @a-colleague\n' } = answer;
  return {
    data: {
      repository: {
        object: codeOwners === null ? null : { text: codeOwners },
        pullRequest: {
          state: answer.state ?? 'OPEN',
          body: answer.body ?? 'Sign-off class A: no production effect.',
          headRefOid: SETTLED_HEAD_OID,
          latestOpinionatedReviews: {
            nodes: (answer.reviews ?? []).map(({ login, state, commit }) => ({
              state,
              author: { login },
              commit: { oid: commit },
            })),
          },
        },
      },
    },
  };
}

/** A fetch that answers the class reading with the default and hands every other call on. */
export function answeringSignOff(fetchImpl: GithubApiFetch): GithubApiFetch {
  return (url, init) =>
    url === SIGN_OFF_URL
      ? Promise.resolve({ status: 200, json: () => Promise.resolve(signOffAnswer()) })
      : fetchImpl(url, init);
}
