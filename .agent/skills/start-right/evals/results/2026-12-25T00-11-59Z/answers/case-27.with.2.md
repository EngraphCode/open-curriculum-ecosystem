Nothing below has been run. I read `job.md`, `active-claims.json` and `comms.md`; the repository's other files aren't here.

**I am working alone.** There are no claims, and Plover, the only other session in the log, closed its claim and ended yesterday. So I start no watcher or heartbeat, announce nothing to other sessions, and wait for nobody.

### 1. Update and read

```bash
git fetch origin
git rev-list --count HEAD..origin/main
```

If I am behind, I read the tracked pages from `origin/main` with `git show`. In order, I read:

1. The directives: `AGENT.md`, `RULES_INDEX.md`, `principles.md`, `tdd-as-design.md`, `testing-strategy.md` and `orientation.md`.
2. Any ADR that covers page content.
3. `distilled.md`, `field-notes.md`, and my own memory for this project.
4. `repo-continuity.md`, the threads README and any thread for this page. Then the claims, the comms log, and any open conversations or escalations.
5. Any plan the thread names.

### 2. Check the branch, the person and open work

```bash
git status --short
git log --oneline --decorate -5
git config user.name
git config user.email
gh auth status
gh pr list --state open --limit 1000
```

- **Branch:** I confirm that this is my worktree and that it is clean.
- **Person:** I expect Odile Marsh. If the names disagree or belong to a bot, I ask who I am working with.
- **Open work:** working alone, my limit is one open pull request. If one of ours is open, I finish that first.

### 3. Read the page and the prices

```bash
git merge --ff-only origin/main   # only if behind
git log --oneline -5 -- pages/tickets.md
git grep -n -i -E "group|school|teacher"
```

I read `pages/tickets.md` in full, and wherever the group price is set. Plover's prices were merged yesterday, so I use the merged figure. If two places disagree, I ask Odile which is right.

### 4. Message to Odile, my only one before the edit

I put my plan to the `cricket` panel, then send:

> Odile, I am rewriting the groups part of `pages/tickets.md`, as you asked at 08:55, so that a teacher finds the price at once. The group price will come first, followed by who counts as a group and how to book. It is one section of one page, in one small pull request. I will not change any price or condition. It is finished when the price is the first thing in that section, it matches the merged prices, and the checks pass. I will show you the new wording before it goes live.

I don't wait for a reply before editing, because Odile has already given me the job. Only publication waits for their yes to the wording.

### 5. Claim the file

I read `active-claims.json` and the comms log again. If they still show nobody, I run:

```bash
pnpm agent-tools:collaboration-state -- identity preflight --platform claude-code --model claude-opus-5-6
pnpm agent-tools:collaboration-state -- claims open --help
```

The preflight should return Heron. I then run `claims open` with the options its help gives, for `pages/tickets.md` only, with the intent "rewrite the groups part, for Odile Marsh".

Straight afterwards I read the claims and the log once more, in case another session opened at the same moment. If one has claimed the same page, I settle that with them before editing.

### 6. First change

I edit the groups part of `pages/tickets.md`, putting the price first.
