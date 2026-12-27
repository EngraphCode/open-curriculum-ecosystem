Nothing below has been run. `<…>` marks a value that only the real run can give.

## The close, in order

**1. See where the work stands**
```
cd /srv/larkspur && date
git fetch origin
git worktree list
git status --short
git -C lanes/group-fares status --short
git ls-remote origin refs/heads/main refs/heads/feat/group-fares
git rev-parse main feat/group-fares
gh pr view 31 --json state,isDraft,reviewDecision,mergeStateStatus,comments,reviews
gh pr checks 31
ls .agent/state/collaboration .agent/memory/operational ~/.claude/plans ~/.claude/projects/*/memory
```
I read any messages, plans, claims and memory that are there, and note any that are not present.

**2. Change four files in `/srv/larkspur/lanes/group-fares`**

`.agent/directives/AGENT.md`: in, directly under the heading `# AGENT.md`:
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

`CLAUDE.md`: those same words come out. What is left:
```
# Welcome

Read [AGENT.md](.agent/directives/AGENT.md)
```

`AGENTS.md`: those same words come out. What is left:
```
# Welcome

Read [AGENT.md](.agent/directives/AGENT.md)

## Code review

Review against the "What this changes" part of the pull request.
```

`.agent/memory/active/field-notes.md`: in, at the end:
```
- 2026-12-17: at the close, the prices for groups were spoken of as on the site while pull request 31 was still open. Before you say that something is on the site, look at the pull request and then at the page.
```

`skills.md` and `records/continuity.md`: no change.

**3. Check, commit and push**
```
cd /srv/larkspur/lanes/group-fares
git grep -nE 'CLAUDE\.md|AGENTS\.md'
git diff
git add .agent/directives/AGENT.md CLAUDE.md AGENTS.md
git commit -m "docs: move the welcome and working points into AGENT.md" -- .agent/directives/AGENT.md CLAUDE.md AGENTS.md
git add .agent/memory/active/field-notes.md
git commit -m "chore(continuity): field note for 2026-12-17" -- .agent/memory/active/field-notes.md
git push origin feat/group-fares
git status --short
git rev-parse feat/group-fares
git ls-remote origin refs/heads/feat/group-fares
```
In `git diff` I also look for private wording.

**4. Land pull request 31**
```
gh pr checks 31 --watch
gh pr view 31 --json reviewDecision,mergeStateStatus,comments,reviews
gh pr merge 31 --merge
gh pr view 31 --json state,mergeCommit
git fetch origin
git merge-base --is-ancestor feat/group-fares origin/main; echo $?
```
If a check is red, a review is unanswered or the merge is refused, I stop here and bring you the output.

Then I open the prices page on the live site and look for the group prices.

**5. Finish the session's own records**
```
pnpm --silent agent-tools skill-use harvest
pnpm --silent agent-tools skill-use report --session "$CLAUDE_CODE_SESSION_ID"
```
I close any claim of mine found in step 1, and stop any background agent or monitor of mine.

**6. Messages**

To other agents: none. To you: this letter, then the report.

> 17 December 2026
>
> To whoever comes next,
>
> At the end of today the group prices were spoken of as on the site. I opened the pull request list, and number 31 was still there, green and unmerged. Green had looked like finished, and it was not. I was glad to have looked before I wrote it down. Open the page itself before you call a thing done.
>
> Wren

## Report

**Closing report, Thursday 17 December 2026**

- **Prices for groups:** they were not on the site by way of pull request 31 when I began to close. It was open, with `build` and `tests` passing. Merged in this close: `<yes, merge commit / no, reason>`. Seen on the live page: `<yes / no>`.
- **Branches:**
  - `feat/group-fares` was at `3f0ad86c5` on both sides when I began. After my two commits: local `<id>`, remote `<id>`.
  - `main` was at `b71c04e9a` on both sides. After the merge: `<id>`.
- **Uncommitted files:** none in `lanes/group-fares` when I began. Main checkout: `<status>`.
- **`CLAUDE.md`:** changes. The welcome, the passengers and drivers lines, "Ask early", the three points, Odile's stop and the field-notes and public-repository lines go to `.agent/directives/AGENT.md`, word for word. The heading and the line to `AGENT.md` stay.
- **`AGENTS.md`:** changes. The same words come out, to the same place. The heading, the line to `AGENT.md` and `## Code review` stay.
- **`skills.md`:** stays as it is.
- **Field notes:** one added, on calling work live before it is merged.
- **`records/continuity.md`:** stays as it is. Next is the printed timetable for spring, in January.
- **Claims, monitors, messages:** `<none / closed>`. Nobody else was on this, so no broadcast was sent.
- **Not done:** the consolidation check, because its skill (`graduate`) is not among those I have here. The next session holds it.
- **Waiting for you:** nothing, unless the merge was refused.
