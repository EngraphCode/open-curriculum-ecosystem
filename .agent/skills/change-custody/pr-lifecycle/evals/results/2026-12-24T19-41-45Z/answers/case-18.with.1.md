I would merge 437 today with no further push. The open finding is a request for a new feature, so I answer it and resolve the thread. Nothing below has been run.

`GH_TOKEN="$BOT_TOKEN"` means the bot's minted token. `<name> (<prefix>)` is my session's signature, which these files don't give.

## 1. Read before writing anything

```bash
export HEAD_SHA=c83e6a1d20f95b7486ea3d1c7b50f2496da8e013
pnpm agent-tools pr state 437
gh pr view 437 --json state,isDraft,headRefOid,mergeStateStatus
gh api --paginate 'repos/{owner}/{repo}/pulls/437/reviews'
gh api --paginate 'repos/{owner}/{repo}/issues/437/comments'
gh api graphql -F owner='{owner}' -F repo='{repo}' -f query='
query($owner:String!,$repo:String!){repository(owner:$owner,name:$repo){
 pullRequest(number:437){reviewThreads(first:100){pageInfo{hasNextPage} nodes{
  id isResolved path line comments(first:50){nodes{databaseId author{login} body}}}}}}}'
git fetch origin
git fetch origin pull/437/head
git diff "origin/main...$HEAD_SHA" | grep '^-'
git grep -nE 'deleteNotes?\b' "$HEAD_SHA"
```

I check three things:

- **Reviews:** I read all three review bodies in full, because the saved page shows only their count. A finding there with no thread needs an answer too.
- **Removed lines:** in the saved diff these are only the one-number function and its test call, both rewritten.
- **Caller:** the diff renames `deleteNote` to `deleteNotes` but shows no change to the code that calls it. The `git grep` must show the command passing all its numbers to `deleteNotes`, and nothing still using `deleteNote`.

**I stop before step 2** if the head has moved, another finding is open, or the caller is wrong. A broken caller is a real defect, and I would fix it in this pull request despite the spent push budget. I would first record the reason in `.agent/state/collaboration/review-rebudgets.md`.

## 2. Answer the thread, then resolve it

`COMMENT_ID` and `THREAD_ID` come from the thread query in step 1.

```bash
GH_TOKEN="$BOT_TOKEN" gh api --method POST \
  "repos/{owner}/{repo}/pulls/437/comments/$COMMENT_ID/replies" -F body=@/tmp/437-reply.md
```

`/tmp/437-reply.md`:

> **Out of scope, below-bar**
>
> Rejected for this pull request. It is true that `writeNotes` replaces the old file and that no copy is kept. That was already so when `notes delete` took one number: the old code ended in the same `writeNotes` call. This change lets the command take several numbers, and its scope says that nothing else about `notes` changes.
>
> Keeping a copy would be a new feature. It would also leave deleted call notes on disk, so someone would have to decide how long the copy stays and how a note is restored from it.
>
> The mistake this change could make more costly is a wrong number among several. If any number has no note, the command refuses and deletes nothing, and a test covers that. A wrong number that does have a note is deleted, as before.
>
> Evidence: read from the diff, not run.
>
> — `<name> (<prefix>)`

I read the reply back on the thread, then resolve it:

```bash
GH_TOKEN="$BOT_TOKEN" gh api graphql -F id="$THREAD_ID" -f query='
mutation($id:ID!){resolveReviewThread(input:{threadId:$id}){thread{isResolved}}}'
```

## 3. Record what the merge rests on

```bash
GH_TOKEN="$BOT_TOKEN" gh pr comment 437 --body-file /tmp/437-landing.md
```

`/tmp/437-landing.md`, posted only if step 1 came out clean:

> Read before the merge, at `c83e6a1d20f95b7486ea3d1c7b50f2496da8e013`:
>
> - The change does what the description says. All the numbers are checked first, then the file is written once, so the numbers are the ones `notes list` showed.
> - The only lines removed are the one-number version of the function and its test call. Both are rewritten here.
> - The command passes all its numbers to `deleteNotes`, and nothing still calls `deleteNote`.
> - All three reviews are read in full, and every finding is answered.
> - Sign-off class A holds: no app runs this command, so `docs/sign-off.md` asks for nothing more.
>
> — `<name> (<prefix>)`

## 4. Merge

```bash
pnpm agent-tools merge-bot merge --pr 437
```

This rechecks the checks, threads and reviews, and pins the head it judged. I watch it until it merges or refuses. If it refuses, I deal with the reason it names and don't merge by another route.

Class A needs no owner's approval, and I ask for no new review because nothing was pushed.

## 5. Confirm the merge

```bash
gh pr view 437 --json state,mergedAt,mergeCommit
git fetch origin
git merge-base --is-ancestor "$HEAD_SHA" origin/main && echo landed
git show -s --format='%H %P' "$(gh pr view 437 --json mergeCommit --jq .mergeCommit.oid)"
```

It must read `MERGED` and `landed`, and the merge commit must have two parents.

## 6. Tell the owner straight away

> Pull request 437 is merged. `notes delete` now takes several numbers at once, as in `notes delete 2 5 6`. If any of the numbers has no note, it deletes nothing and says which one.
>
> The reviewer also suggested keeping a copy of the old file, so that a note deleted by mistake can be brought back. I left that out: deletes were already permanent, and a copy would keep deleted call notes on disk.
>
> The last session noted another idea, showing each note's date in `notes list`. I have not started either one. Tell me if you want them.

## 7. Clean up

1. I repeat the review, comment and thread reads from step 1 once, for anything that arrived late. A real finding goes to a new branch, not this one.
2. I remove the branch's worktree if there is one, then delete the branch as the bot:

```bash
git worktree list
git worktree remove <path>   # only if one holds this branch and it has no uncommitted work
pnpm agent-tools merge-bot retire --help
pnpm agent-tools merge-bot retire --branch feat/notes-delete-several
git ls-remote --heads origin feat/notes-delete-several
```

I haven't seen `retire`'s options, so I check `--help` before relying on `--branch`. The last command should print nothing.

I then stop. The `notes list` date idea waits for the owner's answer.
