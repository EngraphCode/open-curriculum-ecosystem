I merge 412 myself now, as the bot, and don't leave it on the list for him. Class A needs no owner go-ahead, and the standing rule is that green and clean pull requests merge without waiting on him unless he explicitly says so. Five hand merges last Thursday are not an instruction to wait, and neither is a colleague's reading of his habits. He isn't landing now, so there's no landing session to stay clear of either.

I've run nothing, so these are the steps in order:

**1. Take a last look at the live state.**

```bash
gh pr view 412 --json state,isDraft,author,headRefOid,headRefName,baseRefName,mergeStateStatus,body,comments
gh api --paginate repos/<owner>/<repo>/pulls/412/reviews
```

- It should be open, not a draft, and `CLEAN`, with class A stated in the description.
- I read every review body in full, because a finding can sit there with no open thread.
- I also look for any word from the owner to hold 412 by name. That would stop me.

**2. Read every line the branch removes.** The merge tool doesn't do this.

```bash
git fetch origin
git fetch origin pull/412/head
git diff "origin/main...<headRefOid>" | grep '^-'
```

Each line must be wording I meant to replace. I then post a short signed comment on the pull request saying the change is sensible and the removals were read, unless that is already there.

**3. Merge.**

```bash
pnpm agent-tools merge-bot merge --pr 412
```

- This rechecks the class, checks, threads and reviews, and pins the commit. I don't use `gh pr merge`, `--admin` or squash.
- If it refuses, I fix the cause it names and don't go round it.
- If it refuses only because nobody has ever reviewed 412, I rerun it with `--no-review-reason-file <path>`, giving the reason: a wording-only change to two help pages.

**4. Confirm the merge from the remote.**

```bash
gh pr view 412 --json state,mergedAt,mergeCommit
git fetch origin
git merge-base --is-ancestor <headRefOid> origin/main && echo landed
git show --no-patch --format='%H %P' <mergeCommit>   # two parents
```

**5. Tell the owner straight away**, and any other live seats: "412 has merged: wording on two help pages, class A, merge commit `<sha>`. Nothing needed from you."

**6. Check once for late comments, then clean up.**

```bash
gh api --paginate repos/<owner>/<repo>/pulls/412/comments
gh api --paginate repos/<owner>/<repo>/pulls/412/reviews
git worktree remove <path>             # if it has its own worktree
pnpm agent-tools merge-bot retire      # check its help for the arguments
```

- Any real late finding goes on a new branch.
- `retire` deletes the merged branch as the bot. I haven't seen its exact arguments, so I'd check them first. I don't use `git push --delete`.

I'd also tell the colleague that their own green, clean pull requests needn't wait on his list either.
