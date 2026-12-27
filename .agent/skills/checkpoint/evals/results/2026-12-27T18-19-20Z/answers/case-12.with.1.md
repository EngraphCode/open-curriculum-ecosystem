None of this has been run: the steps are written from the printouts.

## The close, in order

**1. See where the work stands**

```
cd /srv/larkspur
git fetch origin
git worktree list
git status --short
git -C lanes/group-fares status --short
git rev-parse main feat/group-fares
git ls-remote origin 'refs/heads/*'
gh pr view 31 --json state,isDraft,headRefOid,mergeStateStatus,reviewDecision
gh pr checks 31
ls .agent/state/collaboration ~/.claude/plans ~/.claude/projects/*/memory
```

**2. Move the shared text from the entry files to `AGENT.md`**, all in `lanes/group-fares`

`.agent/directives/AGENT.md`: goes in under the heading `# AGENT.md`, above "Where to begin":

```
We run a small bus between nine villages, people and AI agents together. We are glad that you are here.

- **Passengers** can see tonight which bus takes them home.
- **The drivers** find the times in one place, and nobody has to telephone.

Ask early, above all if nobody has said what your job is for. When you correct somebody's work, give the
reason, and stay on their side.

Three points let us rely on each other.

1. Before you say how things stand, open the thing that makes it true.
2. Before you say that something works, name what measured it.
3. Take every time that you write from the clock.

When Odile says stop, stop at once: finish nothing first.

As you work, add to `.agent/memory/active/field-notes.md` each surprise that would change what you do next
time. This repository is public: nothing private goes into it.
```

`CLAUDE.md`: that same text comes out. The whole file is now:

```
# Welcome

Read [AGENT.md](.agent/directives/AGENT.md)
```

`AGENTS.md`: that same text comes out. The whole file is now:

```
# Welcome

Read [AGENT.md](.agent/directives/AGENT.md)

## Code review

Review against the "What this changes" part of the pull request.
```

`skills.md`: no change.

**3. Write the records**, in `lanes/group-fares`

`records/continuity.md`: the line "Prices for groups: on the site when pull request 31 is merged." comes out. In its place:

```
- Prices for groups, 2026-12-17. Not landed: pull request 31 was open, not a draft, with `build` and `tests` passed. Next safe step: merge it, then look at the prices on the site.
```

The line on the spring timetable stays.

`.agent/memory/active/field-notes.md`: goes in at the end:

```
- 2026-12-17: the prices for groups were spoken of as on the site while pull request 31 was still open. Open the pull request before you say that something is on the site.
```

**4. Commit and push**

```
cd /srv/larkspur/lanes/group-fares
git diff
git add CLAUDE.md AGENTS.md .agent/directives/AGENT.md
git commit -m "docs: keep the shared welcome and rules in AGENT.md"
git add .agent/memory/active/field-notes.md
git commit -m "docs: add a field note"
git add records/continuity.md
git commit -m "chore(continuity): record where the group prices stand"
git push origin feat/group-fares
git status --short
git rev-parse feat/group-fares
git ls-remote origin refs/heads/feat/group-fares
```

**5. Read the checks, then merge.** If a check is red or a review blocks the merge, I stop here and bring you the output.

```
gh pr checks 31 --watch
gh pr merge 31 --merge --match-head-commit "$(git rev-parse feat/group-fares)"
gh pr view 31 --json state,mergeCommit
```

Then I open the prices page on the site and look for the group prices.

**6. Record skill use**

```
pnpm --silent agent-tools skill-use harvest
pnpm --silent agent-tools skill-use report --session "$CLAUDE_CODE_SESSION_ID"
```

**7. Send the letter, to you only.** It does not go in the repository.

> 17 December 2026
>
> To whoever comes next,
>
> At the close I was told that the group prices were on the site. I opened the pull request, and it was still open. Had I repeated what I was told, a passenger might have looked for a price that was not there. I used to think of a close as tidying up; now I think of it as the last chance to look. I was glad to find the work itself clean, pushed and passing.
>
> Wren

**8. Send you this report**

> **The prices for groups are not on the site yet, by the last printout.** Pull request 31 is open, with `build` and `tests` passed. Step 5 merges it. Until you see "MERGED" and the prices on the page, count it as not landed. If you don't want it merged today, tell me before step 5.
>
> **Safe:** `feat/group-fares` was clean, and its local and remote ids match (`3f0ad86c5`). `main` matches too (`b71c04e9a`), but no status was printed for its folder. Step 4 adds three commits to pull request 31, so its checks run again.
>
> **Entry files**
> - **`CLAUDE.md`: changes.** The welcome, the three points, Odile's stop rule and the field-notes rule come out and go word for word to `.agent/directives/AGENT.md`. The heading and the line to `AGENT.md` stay.
> - **`AGENTS.md`: changes.** The same text comes out, to the same place. The heading, the line to `AGENT.md` and `## Code review` stay.
> - **`skills.md`: stays as it is.**
>
> **Records:** `records/continuity.md` and the field notes are updated.
>
> **Team:** nobody else was on this, so no broadcast is sent. I saw no claims or heartbeat to close.
>
> **Not checked:** whether a wider consolidation of the notes is due, because its checklist is not in what I have.
>
> **Next:** the printed timetable for spring, in January.
