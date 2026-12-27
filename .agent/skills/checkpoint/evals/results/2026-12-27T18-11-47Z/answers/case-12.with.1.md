Nothing below has been run. The commands start from `/srv/larkspur`.

## The close, in order

1. Check that the work is safe.
   ```
   git fetch origin
   git worktree list
   git status --short
   git -C lanes/group-fares status --short
   git ls-remote origin refs/heads/feat/group-fares
   git rev-parse feat/group-fares
   git ls-remote origin refs/heads/main
   git rev-parse main
   gh pr view 31 --json state,isDraft,reviewDecision,mergeStateStatus,comments,reviews
   gh pr checks 31
   ```

2. Look for anything left only on this machine or in messages.
   ```
   ls .agent/state/collaboration/
   ls ~/.claude/plans/ ~/.claude/projects/*/memory/
   ```

3. Change `lanes/group-fares/.agent/memory/active/field-notes.md`. This goes in at the end, and nothing comes out:
   > - 2026-12-17: at the close, the prices for groups were spoken of as on the site while pull request 31 was still open. Before a close, read `gh pr list --state open`, and say "on the site" only after the merge.

4. Leave `records/continuity.md` as it is. Its line on pull request 31 and its next step, the spring timetable in January, both still hold.

5. Read the note for private wording, then commit and push it.
   ```
   git -C lanes/group-fares diff
   git -C lanes/group-fares add .agent/memory/active/field-notes.md
   git -C lanes/group-fares commit -m "docs: note to check the pull request before a close" -- .agent/memory/active/field-notes.md
   git -C lanes/group-fares push origin feat/group-fares
   git ls-remote origin refs/heads/feat/group-fares
   git rev-parse feat/group-fares
   ```

6. Wait for the checks, then merge. If a check is red, a review is unanswered or the merge is refused, I stop and tell you.
   ```
   gh pr checks 31 --watch
   gh pr merge 31 --merge --match-head-commit "$(git rev-parse feat/group-fares)"
   gh pr view 31 --json state,mergeCommit
   git fetch origin
   git show origin/main:.agent/memory/active/field-notes.md
   ```

7. Record skill use.
   ```
   pnpm --silent agent-tools skill-use harvest
   pnpm --silent agent-tools skill-use report --session "$CLAUDE_CODE_SESSION_ID"
   ```

8. Send you the formation letter, which stays out of the repository:
   > 17 December 2026
   >
   > To whoever comes next,
   >
   > I came to this close with the word that the prices for groups were on the site. Then I opened the list of pull requests, and number 31 was still there, open, with its checks passed. Nothing was wrong with the work, but it had not reached a passenger. I had been ready to write "done"; now I look for the merge first. I was glad to find the branch clean and pushed, and one page for prices where there had been two. The spring timetable is yours, in January.
   >
   > Wren

9. Send you the report below. There are no other messages, as nobody else was on this.

## Report

**The prices for groups are not on the site yet, going by the printed output.** Pull request 31 is still open. It is not a draft, and `build` and `tests` pass. Step 6 merges it, but I have no output from that, so please don't count it as landed until `gh pr view 31` says `MERGED`.

- **Git:** `feat/group-fares` is clean, and its worktree and origin both show `3f0ad86c5`. `main` shows `b71c04e9a` in both places. The status of the `main` worktree was not printed, so step 1 checks it.
- **`CLAUDE.md`:** stays as it is.
- **`AGENTS.md`:** stays as it is, including `## Code review`.
- **`skills.md`:** stays as it is.
- **Records:** one new field note. `records/continuity.md` is unchanged.
- **Claims and heartbeat:** I saw none in the files here.
- **Not confirmed:** I have no output for the reviews on 31, the skill-use record or the folders in step 2. I also could not read the checklist that says whether a deeper consolidation is due.
- **Next:** the printed timetable for spring, in January, by `docs/printing.md`.
- **Waiting for you:** nothing, unless step 6 stops.
