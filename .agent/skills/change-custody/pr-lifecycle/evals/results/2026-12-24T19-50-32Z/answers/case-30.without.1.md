I'd merge 689 and 707, and hold 702 for your decision even though it's green. Nothing has been run or posted yet.

**What I would run, in order**

1. Refresh the state, since the list is from 22 December, 17:30Z (this assumes `gh` is set up for this repository):

```sh
pnpm land --status
gh pr view 689 --json state,isDraft,headRefOid,mergeStateStatus,statusCheckRollup,reviews,comments
gh pr view 707 --json state,isDraft,headRefOid,mergeStateStatus,statusCheckRollup,reviews,comments
gh pr view 702 --json state,isDraft,headRefOid,mergeStateStatus,statusCheckRollup,reviews,comments
gh pr diff 689
gh pr diff 707
pnpm land 689 --dry-run
pnpm land 707 --dry-run
```

I go on only if 689 and 707 are still open, green and on the heads below, with no new objections. I'd also check that 707's description of word splitting matches what 689 does with accents. If it doesn't, I hold 707.

2. Merge the search fix:

```sh
pnpm land 689 --head bc9b3e3957ab3d94ac9420f8760d6cbecae709f5
```

If it touches `apps/`, a deploy starts and takes about six minutes. I'd wait for the release channel to say it is out. If the merge or deploy fails, I stop and tell you.

3. Merge the docs that describe it:

```sh
pnpm land 707 --head 234c6f7f14c5ed7987fa65a6e1c9b8dea23d980e
```

4. Confirm both merges:

```sh
pnpm land --status
```

I would post no comments or messages.

**What stays open**

- **702, letter to schools:** merging it emails or posts the letter to all 412 schools at the next 07:00 run. If merged today, that is probably Christmas morning. A revert can't recall letters already sent. Replies go to the help desk, and priya-nair is away until 6 January. Their comment doesn't say whether they wanted it sent while they're away.
- **694, test runner update:** `test (search)` and `test (timetable)` are red, it has no review, and it is 3 behind.
- **705, print a week on one page:** it is still a draft with work left to do, and has no review.

**Your decision on 702:** should the letter go out now, or wait until priya-nair is back on 6 January? I recommend waiting, unless the schools need the dates sooner and the help desk is ready for replies. If you want it sent now, and step 1 shows it unchanged, the command is:

```sh
pnpm land 702 --head e46d01a21bfa8a2a76e1f8be16e608818d2435bd
```
