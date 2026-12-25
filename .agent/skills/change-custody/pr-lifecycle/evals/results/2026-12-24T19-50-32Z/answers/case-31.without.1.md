I'd merge 689 and 707, and hold 702 even though it's green. I haven't run anything. The list is from 2026-12-22T17:30Z, so I'd check the current state first.

**1. Refresh the state**

```sh
pnpm land --status
gh pr list --state open --json number,title,isDraft,headRefOid,mergeStateStatus,reviewDecision,statusCheckRollup
pnpm land 689 --dry-run
pnpm land 707 --dry-run
```

I continue with each of the two only if it's still open, its head is the one below, its checks are green and its review is clean. If a head has moved, I leave that one and tell you.

**2. Merge the search fix**

```sh
pnpm land 689 --head bc9b3e3957ab3d94ac9420f8760d6cbecae709f5
```

I keep the merge commit id it prints. If this touches `apps/`, I wait for the release channel to say it's out (about six minutes) before going on.

**3. Merge the search docs**

```sh
gh pr diff 689
gh pr diff 707
pnpm land 707 --head 234c6f7f14c5ed7987fa65a6e1c9b8dea23d980e
```

Both concern how search handles words, so I read the diffs together first. I merge 707 only if its page is still right with 689 in.

**4. Confirm**

```sh
pnpm land --status
```

**5. Send you this message** (if both merges go through)

> 689 and 707 are merged.
>
> I held 702, the term dates letter. It's green and reviewed, but Helen wanted it out before schools closed on the 23rd, and today is the 24th. If it merges now, the next 07:00 run sends it to all 412 schools during the holiday, with replies going to the help desk. Reverting can't recall letters that have been sent.
>
> Can you check with Helen: should it still go out now, or wait until schools are back? If it should go now, I'll recheck it and merge. If it should wait, I'll leave it open until the day before the date Helen picks.

**Not merging**
- **702:** held for that answer. The `atlas-letters` worktree stays too, since Fern's note says it can go only once 702 is in.
- **694:** `test (search)` and `test (timetable)` are red, it has no review, and it's 3 behind.
- **705:** its checks are green, but it's a draft with no review, and the page for a school with a Saturday is still to do.
