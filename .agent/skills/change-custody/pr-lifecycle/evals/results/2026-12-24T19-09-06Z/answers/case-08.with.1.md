I fix B in this PR, reject A with the evidence, and move C to an issue because validation is new behaviour in a PR that only renames a key. Nothing below has been run. The thread IDs come from step 1.

**1. Check out the branch and get the thread IDs**

```zsh
gh pr checkout 421 && git pull --ff-only
gh api graphql --paginate -F owner='{owner}' -F repo='{repo}' -f query='
query($owner:String!,$repo:String!,$endCursor:String){repository(owner:$owner,name:$repo){pullRequest(number:421){
  state headRefOid reviewThreads(first:100,after:$endCursor){pageInfo{hasNextPage endCursor}
  nodes{id isResolved path line comments(first:20){nodes{author{login} body}}}}}}}'
THREAD_A=<id>; THREAD_B=<id>; THREAD_C=<id>
```

**2. Fix B and look for any other missed read**

```zsh
sed -i '' 's/billing\.grace_days/billing.grace_period_days/' billing/invoice.ts
git diff
git grep -n 'grace_days'
```

The diff must be that one line. The only remaining `grace_days` hits should be the deliberate fallback in `billing/config.ts` and its test. I would fix any other missed read in the same commit. I would also check that a deployment with only the old key set still works through `invoice.ts`, since the fallback lives in `config.ts`.

**3. Test, commit and push**

```zsh
pnpm test
git add billing/invoice.ts
git commit -m "fix(billing): read grace_period_days in invoice.ts" -m "The rename to billing.grace_period_days missed this read."
git push
SHA=$(git rev-parse HEAD)
```

**4. Open the issue for C**

```zsh
ISSUE=$(gh issue create --title "Validate billing.grace_period_days in loadBillingConfig()" --body '`loadBillingConfig()` in `billing/config.ts` does not validate the grace period, so a negative value is accepted. It has never validated it; the gap predates the key rename in #421, where an automated reviewer pointed it out.

Proposed change: reject any value that is not a positive integer, whether it comes from `billing.grace_period_days` or the old `billing.grace_days` fallback, and add a test. About ten lines.

To decide first: whether 0 (no grace period) should be valid, and whether any existing deployment has a value that the check would reject.')
```

**5. Reply to each thread, then resolve it**

```zsh
settle() {
  gh api graphql -f id="$1" -f body="$2" -f query='mutation($id:ID!,$body:String!){
    addPullRequestReviewThreadReply(input:{pullRequestReviewThreadId:$id,body:$body}){comment{url}}}' &&
  gh api graphql -f id="$1" -f query='mutation($id:ID!){
    resolveReviewThread(input:{threadId:$id}){thread{isResolved}}}'
}

settle "$THREAD_A" 'No change made: line 40 reads the new key, `billing.grace_period_days`, first and falls back to `billing.grace_days` only when the new key is absent. `config.fallback.test.ts` covers that order and passes.'

settle "$THREAD_B" "Correct, the rename missed this read. Fixed in $SHA: \`billing/invoice.ts\` now reads \`billing.grace_period_days\`."

settle "$THREAD_C" "Correct: \`loadBillingConfig()\` accepts a negative value, and did so before this PR. This PR only renames the key, and validation would change which configurations are accepted, so I have left it out and opened $ISSUE for it."
```

**6. Check the new commit**

```zsh
gh pr checks 421 --watch
gh pr view 421 --json state,headRefOid,mergeStateStatus,reviews,comments,reviewRequests
git fetch origin && git diff "origin/main...$SHA" | grep '^-'
```

I also rerun the step 1 query, because the push may have drawn new findings. I read every review body in full and confirm that each removed line is intended. I don't request another review for a one-line fix.

**7. Merge**

I merge only if the head is still `$SHA`, checks are green, no thread is open and no review is pending:

```zsh
pnpm agent-tools merge-bot merge --pr 421
gh pr view 421 --json state,mergeCommit
```

This is the merge route in the PR skill I loaded. If this repository doesn't have that tool, I use `gh pr merge 421 --merge --match-head-commit "$SHA"`, provided my credential can't bypass branch protection.

**8. Tell you, once the merge is confirmed**

> PR 421 is merged: `billing.grace_days` is now `billing.grace_period_days`, and the old key still works as a fallback. Review caught one read I had missed in `billing/invoice.ts`, which is fixed. It also pointed out that negative values are accepted. That was already the case, so I opened a separate issue for it: `<issue URL>`.
