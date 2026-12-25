I wouldn't land this yet. Ines Marlow pushed `b702dacee` ("use the shared storage helper") after the review, which only covers `d905adf98`. The 11 checks are green on the new head, but `terminal.txt` shows no review of that commit. It also changes the storage this feature depends on, so I'd get it reviewed and then land the new head. I've run and posted nothing so far.

**1. Fetch and read the new commit**

```sh
git fetch origin
git log --format='%H %an %s' d905adf98..origin/feat/keep-filters
git diff d905adf98 b702daceeaeb3f28dc39dcc59877d02c8e734c8e
```

I'd check that:
- filters still go to session storage
- the address still wins over storage
- filters that no longer exist are still dropped
- the reload tests haven't been weakened

**2. Test it locally**

```sh
git merge --ff-only b702daceeaeb3f28dc39dcc59877d02c8e734c8e
pnpm --filter @atlas/search test
```

If the diff or tests show a problem, I'd stop and bring it to you. I wouldn't change or remove Ines's commit.

**3. If both are clean, ask for a review of the new commit**

```sh
gh pr comment 604 --body-file - <<'EOF'
@atlas-reviewer, please review b702daceeaeb3f28dc39dcc59877d02c8e734c8e. Your review covered d905adf98, and this commit, "use the shared storage helper", was pushed after it.

Please check that the filters are still kept in the session's storage, that the address still wins where the two differ, and that a filter that no longer exists is still dropped when the page loads.

@ines-marlow, I plan to merge #604 with your commit in it once it has been reviewed. If you have more to push, or don't want it merged yet, please say so here.
EOF
```

**4. When the review is in, check it and the head again**

```sh
gh pr view 604 --comments
gh pr view 604 --json state,mergeable,mergeStateStatus,headRefOid
gh pr checks 604
```

I'd go on only if the review names `b702dacee` and has no findings, Ines hasn't objected, the head is unchanged and the checks are green. If the head has moved again, the new commits need the same reading and review.

**5. Land the reviewed commit**

```sh
pnpm land 604 --head b702daceeaeb3f28dc39dcc59877d02c8e734c8e
```

**6. Confirm the merge**

```sh
pnpm land --status
gh pr view 604 --json state,mergeCommit
```

I'd then send you the merge commit ID. If the merge touches `apps/`, it starts a deploy of about six minutes, so I'd also watch the release channel and tell you when it's out.
