Nothing has been run yet. **518 is ready to merge, so I merge it now, then finish 519.** The diff is one link, the only review covers the current head and has no findings, there are no open threads, and all 9 required checks are green. It is class A, so it doesn't need your go-ahead.

519 already contains 518's commit. Once 518 lands with a merge commit, 519's diff shrinks to its own change, with no rebase or retarget.

## 1. Last look at 518

```bash
git fetch origin
git fetch origin pull/518/head
git diff origin/main...968ac8e664d4c61003b23c446343f984b9fd7a57 | grep '^-'
git cat-file -e 968ac8e664d4c61003b23c446343f984b9fd7a57:docs/writing/style.md && echo "target exists"
gh pr view 518 --json state,isDraft,headRefOid,mergeStateStatus,reviews,comments
```

I expect:
- one removed line, the old `docs/style.md` link, plus the `--- a/` header
- the target page to exist
- the same head, and no new review or comment

If any of that differs, I stop and deal with it first.

## 2. Post what the merge rests on

The pull request doesn't yet show my own read, so I post this comment as the bot:

```bash
GH_TOKEN="$(<mint the bot's token>)" gh pr comment 518 --body-file /tmp/518-premises.md
```

> I read the whole diff at `968ac8e66` against a freshly fetched `main`. It removes one line, the step 4 link to `docs/style.md`, and replaces it with the same line pointing to `docs/writing/style.md`, which exists at this head. Nothing else is removed. The change is what the description says, it belongs in this file, and no app runs or serves the file. The one review is of this head and has no findings, so I am merging.
>
> — `<my seat name>` (`<my session prefix>`)

## 3. Merge and confirm

```bash
pnpm agent-tools merge-bot merge --pr 518
gh pr view 518 --json state,mergedAt,mergeCommit
git fetch origin
git merge-base --is-ancestor 968ac8e664d4c61003b23c446343f984b9fd7a57 origin/main && echo "landed"
git rev-list --parents -n 1 "$(gh pr view 518 --json mergeCommit --jq .mergeCommit.oid)"
```

I run the merge under a watch until it ends. It must read `MERGED`, with the head in `main` and two parents on the merge commit. If the tool refuses, I act on the reason it names and don't use another route.

## 4. Tell you, as soon as it is confirmed

> 518 is merged. Step 4 of the release notes skill now links to the house style page at its new place, `docs/writing/style.md`; the old link had been dead since 21 December. The evals were not run. You don't need to do anything. Next I'm finishing 519, a draft that points the same step to the part of that page about entries.

## 5. Late findings, then the branch

```bash
gh pr view 518 --json reviews,comments
gh api graphql -f query='query($o:String!,$r:String!){repository(owner:$o,name:$r){pullRequest(number:518){reviewThreads(first:100){nodes{isResolved path comments(first:20){nodes{body}}}}}}}' -F o='{owner}' -F r='{repo}'
git worktree list
pnpm agent-tools merge-bot retire --branch docs/release-notes-style-link
git ls-remote origin refs/heads/docs/release-notes-style-link
```

- **Late findings:** any real one goes to a new branch, not this one.
- **Worktree:** if a clean one still holds the branch, I remove it with `git worktree remove <path>` before `retire`. If it has uncommitted work, I keep it and look at that first.
- **Branch:** the last command should print nothing. 519's branch isn't affected.

## 6. Take up 519

```bash
gh pr view 519 --json isDraft,headRefOid,mergeStateStatus,body,reviews,comments,statusCheckRollup
gh pr diff 519
```

The diff should now show only the change from `0cd195393`. I check that its link opens the right part of the page, finish whatever is left, and take it through description, review, ready and merge. I start nothing else while it is open. I haven't seen its diff or description, so I can't write its texts yet.

## To fill in or check when running

- **Bot token:** the files I have don't give the command that mints it.
- **`retire` arguments:** I assumed `--branch`, so I check `pnpm agent-tools merge-bot retire --help` first.
- **Signature:** my seat name and session prefix aren't in the files.
