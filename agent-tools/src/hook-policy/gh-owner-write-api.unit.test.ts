import { describe, expect, it } from 'vitest';

import { findBlockedPattern } from './blocked-patterns.js';

/**
 * The `gh-owner-write` match kind over `gh api` requests, REST and GraphQL.
 * Every row is a string given to the matcher; none is run.
 */

const ENTRY = { pattern: 'gh <write>', match: 'gh-owner-write' } as const;

function isRefused(command: string): boolean {
  return findBlockedPattern(command, [ENTRY]) !== null;
}

const MINT =
  'token=$(pnpm --silent agent-tools merge-bot mint-token --scope pull-request-merge) && ' +
  '[ ${#token} -ge 20 ] || exit 1; ';

describe('gh-owner-write — a gh api write with no token is refused', () => {
  it.each([
    'gh api -X PUT repos/o/r/pulls/1/merge -f merge_method=merge -f sha=abc',
    'gh api --method DELETE repos/o/r/issues/comments/9',
    'gh api --method=DELETE repos/o/r/issues/comments/9',
    'gh api -XPATCH repos/o/r/pulls/1 -f title=x',
    'gh api -iXPATCH repos/o/r/pulls/1',
    'gh api -X=PATCH repos/o/r/pulls/1',
    'gh api -X GET -X DELETE repos/o/r/labels/x',
    'gh api -X "$method" repos/o/r/pulls/1',
    'gh api repos/o/r/issues/1/comments -f body=hello',
    'gh api repos/o/r/issues/1/comments -Fbody=@file',
    'gh api repos/o/r/issues/1/comments --raw-field body=hello',
    'gh api repos/o/r/pulls/1/comments/5/replies -f body=thanks',
    'gh api repos/o/r/pulls/1/requested_reviewers --input reviewers.json',
    'gh api -X PUT repos/o/r/pulls/5/reviews/9/dismissals -f message=x',
    'gh api -X DELETE repos/o/r/pulls/5/reviews',
    'gh api repos/o/r/pulls/1 --unknown-option',
  ])('%s', (command) => {
    expect(isRefused(command)).toBe(true);
  });
});

describe('gh-owner-write — a gh api read, a review submission or a token passes', () => {
  it.each([
    'gh api repos/o/r/pulls/1/reviews --jq ".[].state"',
    'gh api "users/${BOT_SLUG}%5Bbot%5D" --jq .id',
    'gh api -X GET search/issues -f q=is:open',
    'gh api -XGET search/issues --input x.json',
    'gh api --method get repos/o/r',
    'gh api -i --paginate --slurp repos/o/r/pulls -H "Accept: x" -q ".[] | .f"',
    'out=$(GH_TOKEN="$token" gh api -i user 2>/dev/null || true)',
    'gh api -X POST repos/o/r/pulls/5/reviews -f event=COMMENT -f body=x',
    'gh api "repos/$R/pulls/$n/reviews" --input review.json',
    'gh api --help',
    'echo 1 | xargs gh api repos/o/r/pulls/1',
    `${MINT}GH_TOKEN="$token" gh api -X PUT repos/o/r/pulls/1/merge -f sha=abc`,
    'GH_TOKEN="$op" gh api -X POST repos/o/r/pulls/1/requested_reviewers -f "reviewers[]=copilot-pull-request-reviewer[bot]"',
    'gh api "repos/$o/pulls" --jq \'.[] | select(.a == "b")\'; bash x.sh',
    'gh api "repos/$R/pulls/$n/reviews" -f event=COMMENT; bash x.sh',
  ])('%s', (command) => {
    expect(isRefused(command)).toBe(false);
  });
});

describe('gh-owner-write — a GraphQL request that writes, or cannot be read, is refused', () => {
  it.each([
    "gh api graphql -f query='mutation($t:ID!){resolveReviewThread(input:{threadId:$t}){thread{isResolved}}}' -f t=X",
    "gh api graphql -f query='mutation($t:ID!,$b:String!){addPullRequestReviewThreadReply(input:{pullRequestReviewThreadId:$t,body:$b}){comment{id}}}'",
    "gh api graphql -f query='\nmutation{x}'",
    "gh api graphql -f query='# query{a}\nmutation{x}'",
    "gh api graphql -f query='query A{a} mutation B{x}'",
    "gh api graphql -f query='mutation{addPullRequestReview(input:{}){id} addComment(input:{}){id}}'",
    "gh api graphql -f query='mutation{addPullRequestReview: addComment(input:{}){id}}'",
    "gh api graphql -f query='mutation{...F} fragment F on Mutation{addComment{id}}'",
    "gh api graphql -f query='mutation{addPullRequestReviewComment(input:{}){id}}'",
    'gh api graphql -F query=@query.graphql',
    'gh api graphql -f query="$q"',
    'gh api graphql -f query="$(cat q.graphql)"',
    'gh api graphql -f query="query{a $(cat q.graphql)}"',
    'gh api graphql --input body.json',
    'gh api graphql',
    'gh api /graphql -f query="mutation{x}"',
    'gh api https://api.github.com/graphql -f query="mutation{x}"',
    'bash -c \'gh api graphql -f query="mutation{x}"\'',
    "bash <<'EOT'\ngh api graphql -f query='mutation($t:ID!){x(t:$t){id}}'\nEOT",
    "bash <<'EOT'\ngh api graphql -f query='mutation { x }' --jq .data\nEOT",
  ])('%s', (command) => {
    expect(isRefused(command)).toBe(true);
  });
});

describe('gh-owner-write — a GraphQL query, a review mutation or a token passes', () => {
  it.each([
    'gh api graphql -f query=\'query{repository(owner:"o",name:"r"){pullRequest(number:1){state}}}\'',
    "gh api graphql --paginate -F owner=o -f query='\n  query($n: Int!) {\n    viewer { login }\n  }'",
    "gh api graphql -f query='{viewer{login}}'",
    'gh api graphql -f query=\'query mutation{search(query:"mutation{x}"){issueCount}}\'',
    'gh api graphql -f query="query{node(id:\\"$id\\"){id}}"',
    "gh api graphql -f query='query{...F} fragment F on Query{viewer{login}}'",
    'gh api graphql -f query=\'mutation{addPullRequestReview(input:{pullRequestId:"X",event:COMMENT}){pullRequestReview{id}}}\'',
    'gh api graphql -f query=\'mutation{submitPullRequestReview(input:{pullRequestReviewId:"X",event:APPROVE}){pullRequestReview{id}}}\'',
    "gh api graphql -f query='mutation($i:ID!){r: addPullRequestReview(input:{pullRequestId:$i}) @include(if:true) {clientMutationId}}'",
    'gh api graphql -f query=\'mutation{addPullRequestReview(input:{body:"a) } b"}){clientMutationId}}\'',
    'GH_TOKEN="$token" gh api graphql -f query=\'mutation{x}\'',
    'gh api graphql -f query=\'query{repository(owner:"o",name:"r"){id}}\'; bash x.sh',
    "gh api graphql -f query='query{viewer{login}}' --jq .data; bash x.sh",
    "gh api graphql -f query='query { viewer { login } }' -f owner=o; bash x.sh",
    "gh api graphql -f query='query{viewer{login}}' --paginate; bash x.sh",
  ])('%s', (command) => {
    expect(isRefused(command)).toBe(false);
  });
});
