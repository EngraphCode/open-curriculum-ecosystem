import { ok, type Result } from '@oaknational/result';
import { z } from 'zod';

import { parseCodeOwnerLogins } from '../validators/code-owner-names/validate-no-code-owner-names-helpers.js';
import { graphqlJson } from './github-graphql.js';
import type { GithubApiFetch } from './mint-installation-token.js';
import { goAheadLink, readSignOffClass, type GoAheadTarget } from './sign-off-class.js';

/**
 * The sign-off class at the merge door
 * (`docs/engineering/production-change-sign-off.md`). A pull request whose
 * description states no class, or no one class, is refused. So is one of class
 * C with no go-ahead of the owner on record, and one of class D, whose start
 * the owner decides and which needs at least as much. The record is a link in the
 * description to a comment or review on the pull request, or the owner's
 * approval of the present head.
 *
 * What a program cannot judge is left to the merging seat and said in its
 * words: whether the class is right, and what the linked record says.
 */

/** Whether the class lets the merge go on: the grounds it goes on, or why not. */
type SignOffGate =
  | { readonly kind: 'pass'; readonly grounds: readonly string[] }
  | { readonly kind: 'refuse'; readonly reason: string };

/** The gate, and the head it was read at: an approval is of that head and no later one. */
export interface SignOffReading {
  readonly gate: SignOffGate;
  readonly headRefOid: string;
}

const signOffSchema = z.object({
  data: z.object({
    repository: z.object({
      object: z.object({ text: z.string().nullish() }).nullable(),
      pullRequest: z.object({
        state: z.string(),
        body: z.string(),
        headRefOid: z.string().min(1),
        latestOpinionatedReviews: z.object({
          nodes: z.array(
            z.object({
              state: z.string(),
              author: z.object({ login: z.string() }).nullable(),
              commit: z.object({ oid: z.string() }).nullable(),
            }),
          ),
        }),
      }),
    }),
  }),
});

type PullRequest = z.output<typeof signOffSchema>['data']['repository']['pullRequest'];

/** The code-owners file is read at the default branch, so a pull request cannot name its own owner. */
function signOffQuery(prNumber: number): string {
  return `query($owner: String!, $name: String!) {
  repository(owner: $owner, name: $name) {
    object(expression: "HEAD:.github/CODEOWNERS") { ... on Blob { text } }
    pullRequest(number: ${String(prNumber)}) {
      state
      body
      headRefOid
      latestOpinionatedReviews(first: 100) {
        nodes { state author { login } commit { oid } }
      }
    }
  }
}`;
}

/**
 * The owner of the whole repository, lower-cased: whom the code-owners file's
 * last `*` line names. An owner of some paths only does not sign off for it.
 */
function repositoryOwners(codeOwners: string): readonly string[] {
  const line = codeOwners.split(/\r?\n/u).findLast((candidate) => /^\s*\*\s/u.test(candidate));
  return parseCodeOwnerLogins(line ?? '');
}

/** The owner whose latest word is an approval of the present head, if any. */
function approvingOwner(pull: PullRequest, codeOwners: string): string | undefined {
  const owners = repositoryOwners(codeOwners);
  return pull.latestOpinionatedReviews.nodes.find(
    (review) =>
      review.state === 'APPROVED' &&
      review.commit?.oid === pull.headRefOid &&
      owners.includes(review.author?.login.toLowerCase() ?? ''),
  )?.author?.login;
}

const NO_CLASS =
  'the description states no sign-off class, or leaves the choice open. State one on a line of its own, with its reason, such as "Sign-off class A: no production effect, since no app runs these files." The classes are in docs/engineering/production-change-sign-off.md';

function unclear(name: string, other: string): string {
  return (
    `the sign-off class is unclear: the description states class ${name}, and then the letter ${other} ` +
    'in the same passage. State one class, the highest, on a line of its own, with its reason, ' +
    'in a paragraph that names no other class'
  );
}

function noReason(name: string): string {
  return `the description gives no reason for sign-off class ${name}: put the reason, in one sentence, where the template says REASON`;
}

function noGoAhead(name: string, target: GoAheadTarget): string {
  const pull = `https://github.com/${target.owner}/${target.repoName}/pull/${String(target.prNumber)}`;
  return (
    `sign-off class ${name} needs the owner's go-ahead for this pull request, and none is on record. ` +
    'Once it is given, put it on a line of its own in the description, as "Owner\'s go-ahead: <link>", ' +
    `where the link is to the comment or review here that records it (${pull}#issuecomment-…); ` +
    "the owner's approval of the present head serves too. If the class is lower, correct that line. This command checks that the link is there, not what it says"
  );
}

/** The gate on what was read: pure. */
function decideSignOff(pull: PullRequest, codeOwners: string, target: GoAheadTarget): SignOffGate {
  const statement = readSignOffClass(pull.body);
  if (statement.kind === 'none') {
    return { kind: 'refuse', reason: NO_CLASS };
  }
  const { name } = statement;
  if (statement.kind === 'unclear') {
    return { kind: 'refuse', reason: unclear(name, statement.other) };
  }
  if (statement.kind === 'no-reason') {
    return { kind: 'refuse', reason: noReason(name) };
  }
  if (name === 'A' || name === 'B') {
    return { kind: 'pass', grounds: [`sign-off class ${name}, by the description`] };
  }
  const link = goAheadLink(pull.body, target);
  if (link !== undefined) {
    return {
      kind: 'pass',
      grounds: [`sign-off class ${name}; go-ahead linked at ${link}, which was not read`],
    };
  }
  const owner = approvingOwner(pull, codeOwners);
  return owner === undefined
    ? { kind: 'refuse', reason: noGoAhead(name, target) }
    : { kind: 'pass', grounds: [`sign-off class ${name}; the head is approved by ${owner}`] };
}

/**
 * Read the pull request's description and decide whether its sign-off class
 * lets it merge. One that is not open passes: the verdict refuses it by name.
 *
 * @param fetchImpl - GitHub.
 * @param token - The token minted for this merge.
 * @param target - The repository and the pull request's number.
 */
export async function readSignOffGate(
  fetchImpl: GithubApiFetch,
  token: string,
  target: GoAheadTarget,
): Promise<Result<SignOffReading, Error>> {
  const read = await graphqlJson(
    fetchImpl,
    token,
    'the sign-off class reading',
    {
      query: signOffQuery(target.prNumber),
      variables: { owner: target.owner, name: target.repoName },
    },
    signOffSchema,
  );
  if (!read.ok) {
    return read;
  }
  const { object, pullRequest } = read.value.data.repository;
  const gate: SignOffGate =
    pullRequest.state === 'OPEN'
      ? decideSignOff(pullRequest, object?.text ?? '', target)
      : { kind: 'pass', grounds: [] };
  return ok({ gate, headRefOid: pullRequest.headRefOid });
}
