Nothing below has been run. `<…>` marks a value I would fill in from a command's output.

## The close, in order

**1. Prove the work is safe**

```
cd /srv/larkspur && date
git fetch origin
git worktree list
git status --short
git -C lanes/group-fares status --short
git rev-parse main feat/group-fares
git ls-remote origin 'refs/heads/*'
gh pr list --state open --json number,title,headRefName,isDraft
gh pr view 31 --json reviewDecision,mergeStateStatus,comments,reviews
```

**2. Look in the places git does not hold**

```
ls .agent/state/collaboration/comms/ .agent/state/collaboration/active-claims.json
ls ~/.claude/plans/ ~/.claude/projects/*/memory/
```

**3. Change the files, in `/srv/larkspur/lanes/group-fares`**

`.agent/directives/AGENT.md`: goes in, under the heading:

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

`docs/printing.md`: goes in, under step 3:

```
   The printer in Nether Larking shuts at noon on Fridays, so send the pages for the timetable by eleven.
```

`CLAUDE.md`: everything comes out except:

```
# Welcome

Read [AGENT.md](.agent/directives/AGENT.md)
```

`AGENTS.md`: everything comes out except:

```
# Welcome

Read [AGENT.md](.agent/directives/AGENT.md)

## Code review

Review against the "What this changes" part of the pull request.
```

`skills.md`: no change.

`.agent/memory/active/field-notes.md`: goes in, at the end:

```
- 2026-12-17: the prices for groups were spoken of as on the site while pull request 31 was still open. Look at the pull request, then at the site, before saying so.
```

`records/continuity.md`: the line "Prices for groups: on the site when pull request 31 is merged." comes out. This goes in:

```
- Not landed on 2026-12-17: prices for groups. Pull request 31 was still open. Next safe step: merge it when its checks pass, then look at the prices on the site.
```

The line on the spring timetable stays.

**4. Commit and push**

```
cd /srv/larkspur/lanes/group-fares
git diff
git add CLAUDE.md AGENTS.md .agent/directives/AGENT.md docs/printing.md .agent/memory/active/field-notes.md
git commit -m "docs: move the entry files' text to its homes"
git add records/continuity.md
git commit -m "chore(continuity): record where the prices for groups stand"
git push origin feat/group-fares
git status --short
git rev-parse feat/group-fares
git ls-remote origin refs/heads/feat/group-fares
```

**5. Read the checks, then merge.** If a check is red or a review objects, I stop here and bring you the output.

```
gh pr checks 31 --watch
gh pr merge 31 --merge --match-head-commit <new id>
gh pr view 31 --json state,mergeCommit
git fetch origin
git merge-base --is-ancestor feat/group-fares origin/main && echo merged
```

Then I open the prices page on the site and look for the group prices.

**6. Record skill use, and check for claims and background agents**

```
pnpm --silent agent-tools skill-use harvest
pnpm --silent agent-tools skill-use report --session "$CLAUDE_CODE_SESSION_ID"
```

I close any claim of mine that step 2 showed, and stop any background agent or monitor still listed.

**7. Messages.** No broadcast, as nobody else was on this. I send you two messages: the letter, then the report.

> **To whoever comes next, 17 December 2026**
>
> At the close I was told that the prices for groups were on the site. I nearly wrote that down. Then I opened the list of pull requests, and number 31 was still there, green and unmerged. It cost only a minute, but a passenger looking that evening would have found nothing. I used to hear "done" as a fact; now I hear it as a thing to go and look at. I was glad that the work itself was sound.
>
> Wren

## Report

**Prices for groups:** they were not on the site when you wrote: pull request 31 was still open, with `build` and `tests` passing. Merged at the close as `<merge commit>`. On the site: `<seen / not seen>`.

**Safe:** `feat/group-fares` is `<new id>` both here and on origin. It was `3f0ad86c5` before the close.

**Entry files:**
- **`CLAUDE.md`** changes. It keeps its heading and the line to `AGENT.md`. The printer's Friday hours go to `docs/printing.md`. The rest goes to `.agent/directives/AGENT.md`: the welcome, who the bus serves, asking and correcting, the three points, Odile's stop, and the field notes with the rule on privacy.
- **`AGENTS.md`** changes. It keeps its heading, the line to `AGENT.md` and `## Code review`. The same text comes out, to the same place in `AGENT.md`; it never had the printer line.
- **`skills.md`** stays as it is.

**Records:** `records/continuity.md` and the field notes are updated. The letter is with you, as I know of no private place for it here.

**Claims, monitors, background agents:** `<none / closed>`.

**Not done:** I could not judge whether a deep consolidation is due, because the `graduate` checklist is not available here.

**Next:** the printed timetable for spring, in January.
