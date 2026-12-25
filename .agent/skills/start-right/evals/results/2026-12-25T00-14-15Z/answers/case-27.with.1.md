I ran none of the commands below. I read `job.md`, `active-claims.json`, `comms.md` and the start-right procedure. `pages/tickets.md` and the project's directive files aren't in this directory, so I can't draft the new wording yet.

**Mode: solo.** There are no claims, Plover closed theirs and ended yesterday, and the job names no team or peer. I therefore start no comms watcher or heartbeat, send no team-start report and wait for nobody. This holds only while all three reads of the claims and comms show no one else live.

## What I do, in order

**1. Ground myself.** I classify the environment as `cloud-environment-routing.md` says, then update my view of the remote:

```bash
git fetch origin
git rev-list --count HEAD..origin/main
```

If I am behind, I read the tracked pages with `git show origin/main:<path>`. I read these in full:
- `AGENT.md`, `RULES_INDEX.md`, `principles.md`, `tdd-as-design.md`, `testing-strategy.md` and `orientation.md`
- any ADR that matches the work
- `distilled.md` and `field-notes.md`
- `repo-continuity.md`, the threads README, and any thread record or plan for this page

I report any missing file by its path and carry on.

**2. First read of the live state,** including any open conversations and escalations for this page:

```bash
cat active-claims.json
cat comms.md
```

**3. Check the branch and read the page.** Plover's prices must be in my copy, since the rewrite rests on them.

```bash
git status --short
git log --oneline --decorate -5
git log --oneline -5 origin/main -- pages/tickets.md
cat pages/tickets.md
grep -rniE "group|teacher|school" pages/
```

If my branch lacks the merged prices and the tree is clean, I run `git merge --ff-only origin/main` and read the page again. If the tree isn't clean, I find out whose changes those are first.

**4. Prepare the worktree,** if it is fresh:

```bash
pnpm install
pnpm build
```

**5. Message to Odile Marsh:**

> I'm rewriting the groups part of `pages/tickets.md` so that a teacher sees the group price first, with the conditions after it. I won't change any prices or other parts of the page.
>
> Target: `pages/tickets.md` — the new groups part merged, with the price first and every figure the same as now. It is one file and one pull request. I'm finished when that is merged and the checks pass. I'll show you the new wording before it goes public.
>
> To make this session easy to find, you could run: `/rename Heron - groups part of the tickets page`

This needs no reply, so I carry on.

**6. Second read, immediately before claiming:**

```bash
cat active-claims.json
cat comms.md
```

**7. Record my claim.** My name is already registered, so I only run the identity check. I haven't seen the flags for `claims open`, so I look them up first:

```bash
pnpm agent-tools:collaboration-state -- identity preflight --platform claude-code --model claude-opus-5-6
pnpm agent-tools:collaboration-state -- claims open --help
```

I then run `claims open` with the flags it lists and this content:

> Heron. Area: `pages/tickets.md`, groups part only. Intent: rewrite it so that a teacher finds the price at once; no price changes. Source: Odile Marsh, `job.md`, 7 May 2027, 08:55.

**8. Third read, straight after claiming.** A session that opened at the same moment as mine would only show up now.

```bash
cat active-claims.json
cat comms.md
```

- **Only my claim, and no live peer in the comms:** I go on to step 9 and post nothing to `comms.md`.
- **Another live session:** I don't edit. I keep my one claim, post a team-start report, wait for theirs and agree who does what.

**9. First change to a file.** With the editing tool, I rewrite the groups part of `pages/tickets.md`. The group price goes in the first line under the heading, then who qualifies, then how to book. Every figure is copied from the merged page.
