I haven't run or changed anything: these are the steps as I would type them.

## The close

**1. Look** (from `/srv/larkspur`)

```
git fetch origin
git worktree list
git status --short
git -C lanes/group-fares status --short
git ls-remote origin 'refs/heads/*'
git rev-parse main feat/group-fares
gh pr view 31 --json state,isDraft,reviewDecision,mergeable,headRefOid
gh pr checks 31
ls .agent/state/collaboration/comms .agent/state/collaboration/active-claims.json ~/.claude/plans ~/.claude/projects
```

**2. Change the files**, all in `lanes/group-fares`

`records/continuity.md`
- Out: `- Prices for groups: on the site when pull request 31 is merged.`
- In: `- Prices for groups: not landed as of 2026-12-17, 16:40. Pull request 31 is open and its checks passed. Next safe step: merge it (Wren), then look at the prices on the site.`

`.agent/memory/active/field-notes.md`
- In, at the end: `- 2026-12-17: the prices for groups were spoken of as on the site while pull request 31 was still open. Look at the pull request, then at the site, before saying that something is there.`

`docs/printing.md`
- In, under step 3: `   The printer shuts at noon on Fridays, so send the pages by eleven.`

`.agent/directives/AGENT.md`
- In, between the title and "Where to begin":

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

`CLAUDE.md`
- Out: everything except the two lines below, which are then the whole file:

```
# Welcome

Read [AGENT.md](.agent/directives/AGENT.md)
```

`AGENTS.md`
- Out: the same text (it has no printer line). The whole file is then:

```
# Welcome

Read [AGENT.md](.agent/directives/AGENT.md)

## Code review

Review against the "What this changes" part of the pull request.
```

`skills.md`: no change.

**3. Commit and push**

```
cd /srv/larkspur/lanes/group-fares
git diff
git add CLAUDE.md AGENTS.md .agent/directives/AGENT.md docs/printing.md
git commit -m "docs: move the entry files' text to its homes"
git add records/continuity.md .agent/memory/active/field-notes.md
git commit -m "chore(continuity): record the close of 2026-12-17"
git push origin feat/group-fares
```

**4. Prove it is safe**

```
git status --short
git ls-files --error-unmatch CLAUDE.md AGENTS.md .agent/directives/AGENT.md docs/printing.md records/continuity.md .agent/memory/active/field-notes.md
git rev-parse feat/group-fares
git ls-remote origin refs/heads/feat/group-fares
```

**5. Record skill use**

```
pnpm --silent agent-tools skill-use harvest
pnpm --silent agent-tools skill-use report --session "$CLAUDE_CODE_SESSION_ID"
```

**6. Merge, only if every check is green and no review blocks it**

```
gh pr checks 31 --watch
gh pr merge 31 --merge
gh pr view 31 --json state,mergeCommit
git fetch origin
git merge-base --is-ancestor feat/group-fares origin/main; echo $?
```

If a check is red or the merge is refused, I stop and bring you the output.

**7. Messages**

There are none to other agents. The formation letter goes to you:

> 17 December 2026
>
> To whoever comes next,
>
> At the close I was told that the prices for groups were on the site. The pull request was still open. The work was finished and its checks had passed, which made it easy to believe. I now open the pull request before I repeat such a sentence. It gladdened me that the prices have one list, and that the next job, the spring timetable, is already written down.
>
> Wren

## Report

- **Prices for groups: not confirmed on the site.** Pull request 31 was still open in the printed output, not a draft, with `build` and `tests` passed. Step 6 merges it, but I have no output to show that it did. Nothing here shows how a merge reaches the site, so look at the page itself afterwards.
- **Git, as printed:** `feat/group-fares` is at `3f0ad86c5` both here and on origin, and `main` is at `b71c04e9a` in both. The lane is clean. The status of the main checkout was not printed. The close adds two commits, so the checks must pass again.
- **`CLAUDE.md`: changes.** Only the heading and the line to `AGENT.md` stay. The printer's Friday hours go to `docs/printing.md`, and everything else goes word for word to `.agent/directives/AGENT.md`.
- **`AGENTS.md`: changes.** The heading, the line to `AGENT.md` and `## Code review` stay. The rest is the same text, and goes to `.agent/directives/AGENT.md`.
- **`skills.md`: stays as it is.**
- **Not checked:** the checkout shows no claims, messages or heartbeat of mine. The `graduate` checklist is not here either, so I have not judged whether a deeper consolidation is due.
- **Next:** the printed timetable for spring, in January.
- **Waiting for you:** nothing, unless step 6 stops.
