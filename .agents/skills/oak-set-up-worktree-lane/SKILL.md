---
name: oak-set-up-worktree-lane
description: "Create and verify a lane worktree: branch cut from origin, commit identity checked, dependencies and tools installed, a draft PR. Use for a new lane or a misbehaving worktree. Not for switching branches in place or disposing of a worktree."
---

<!-- Generated from `.agent/skills/set-up-worktree-lane/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Set Up Worktree Lane

> **Operating procedure.** A session reaches this skill by instruction, not by choosing it
> from the listing. See `.agent/skills/references/operating-procedure-skills.md`.

## Applicability

Create and verify a lane worktree: the branch cut explicitly from origin/<base>, the commit identity verified with no worktree-scoped override, deps, the pinned shellcheck and the end-to-end gate's browser installed, a draft PR at first push; in a detected ChatGPT Work cloud host, static branch/base checks only with execution routed to draft-PR CI. Use for a new lane or a misbehaving worktree (commits attributed to nobody, missing env, hook failures). Not for switching branches in place, changing session residency alone, or disposing of a worktree. Wrong looks like: EnterWorktree fresh mode basing the branch on the principal's coordination HEAD so the lane PR ships foreign commits; a worktree-scoped identity override that outlives the next correction.

**Governance**: the procedure that composes three rules at the one moment they all
apply — [`worktree-residency`](../../../.agent/rules/worktree-residency.md) (where you work and
how residency is established), [`worktree-hygiene`](../../../.agent/rules/worktree-hygiene.md)
(lane lifecycle, the first-push draft PR, dispositions), and the estate's
committer identity rule (who commits, and under whose authority), here
[`bot-identity-on-third-party-systems`](../../../.agent/rules/bot-identity-on-third-party-systems.md). Those rules own the doctrine and the
reasoning; this skill owns the ordered steps and the verification, because every
defect in `failure-shapes.md` was found in a worktree that satisfied each rule read separately.

## Use When

- Taking up a lane that needs its own checkout (the normal case — new branch work
  never starts on the principal).
- A worktree is behaving oddly: commits attributed to no GitHub user, a gate failing
  for reasons unrelated to the change, a build that cannot find its environment.
- Auditing an inherited worktree before trusting it.

Not for: switching branches in place; the session-level residency switch on its own
(`EnterWorktree` — step 4 here); disposing of a finished worktree (that is
`worktree-hygiene` §6).

## Where the rest is

Four situations have their own file. When one applies, read its file in full before you act.

| Read | When |
| --- | --- |
| [`references/chatgpt-work.md`](../../../.agent/skills/set-up-worktree-lane/references/chatgpt-work.md) | When step 0 selects the ChatGPT Work profile, before step 1. Steps 4, 5 and 6 carry no marker for it: this file holds what replaces the entry at step 4, the narrower checks at step 5, and the `HUSKY=0`, draft-PR and CI route step 0 places in step 6 |
| [`references/vocabulary-push.md`](../../../.agent/skills/set-up-worktree-lane/references/vocabulary-push.md) | Before any push, the first at step 6 included, that changes a vocabulary, an order or a bound: a renamed term, a re-sequenced step or a re-scoped rule |
| [`references/buildable-lines.md`](../../../.agent/skills/set-up-worktree-lane/references/buildable-lines.md) | When a gate fails after step 3, or before changing how a step 3 line is run: why each of its three lines is scoped as it is, and what each writes |
| [`references/failure-shapes.md`](../../../.agent/skills/set-up-worktree-lane/references/failure-shapes.md) | When a commit, push or pnpm command fails in the worktree and the change does not explain it, before changing an environment variable, purging `node_modules` or retrying under `CI=true`: the `PNPM_HOME` rule and the store-path check are here. Also when a worktree's commits show no matching GitHub user |

## The procedure

### 0. Classify the host before setup

Use the tri-state classification in
[`cloud-environment-routing.md`](../../../.agent/skills/references/cloud-environment-routing.md).
If it selects ChatGPT Work, keep that profile for the whole session. It replaces
the identity and buildability work in steps 2 and 3: read the transport
credential (`gh auth status`; the credential helper or SSH key for `git push`)
so the name a remote write will display is known — not `git config user.email`,
which names only the author — but do not mint or rewrite bot credentials; do not install or run pnpm, Corepack, builds, tests or local
gates. Use the configured default credential and the
`HUSKY=0`/draft-PR/CI route in step 6. Detector error is a stop; a genuine
not-Work result does not by itself identify Claude cloud.

### 1. Cut the branch with an explicit start point

Before the cut, read the work-in-progress count as [`pr-lifecycle` phase 7, the bullet **The work-in-progress limit**](../../../.agent/skills/change-custody/pr-lifecycle/references/phase-7-merge-ready.md) says; at or over the limit no lane is cut.

```bash
git fetch origin
git worktree add --no-track .claude/worktrees/<lane> -b <branch> origin/<base>
```

`<path>` below is that nested directory, `.claude/worktrees/<lane>` (owner ruling
2026-09-30): git ignores its contents, every root check tool ignores it, and entering
it never prompts.

`<base>` is the repository's default branch (refreshed with `git remote set-head origin --auto`, then
read with `git symbolic-ref --short refs/remotes/origin/HEAD` and the `origin/` prefix
stripped, or `gh repo view <owner>/<name> --json defaultBranchRef --jq .defaultBranchRef.name`
with the repository named — derived at the moment of use, never a literal;
`downstream-checkout-never-writes-upstream-surfaces`
verifies both reads), because the default branch is identity held below the tree.
For a build-ahead lane it is the parent branch the worktree is cut from
([`worktree-hygiene`](../../../.agent/rules/worktree-hygiene.md) §1), so the worktree carries the
parent's changes; its draft PR opens against the default branch at first push, the diff
carrying the parent's commits until the parent lands, and is never based on the parent;
once the parent has landed, bring the child onto the default branch before any check against
it — by a merge when the parent landed by merge commit, by a re-cut with the child's own
commits cherry-picked across when it landed by squash (its commits are not ancestors then).
The explicit `origin/<base>` is load-bearing. `EnterWorktree`'s fresh mode documents
branching from the remote's default branch but, with `worktree.baseRef` set to `"head"`
in any settings layer, bases the branch on the **principal's checked-out HEAD**,
whatever branch that is, so the lane PR can ship another branch's commits
riding under the story. That cost a close-and-recreate cycle once already
(PR #673 → #674).

### 2. Verify the commit identity — given to the session, never set here

This step applies to standard and separately provisioned profiles only. In a
detected ChatGPT Work cloud session, step 0 replaces it completely.

The estate's committer identity rule sets who is author and who is committer, on
the owner's word (OCE, 2026-12-22: "The human engineer is the author, the agent is
the committer using the bot credentials"). An agent's session holds both, in the
variables `GIT_AUTHOR_NAME`, `GIT_AUTHOR_EMAIL`, `GIT_COMMITTER_NAME` and
`GIT_COMMITTER_EMAIL`, which its settings give it and which git reads before any
`user.*`. The clone's `user.*` names the person, for the person's own commands. The
mechanics are that rule's; this skill holds no value of an identity. A new worktree
therefore needs no identity step, only a check, run in the session that will commit:

```bash
git -C <path> var GIT_AUTHOR_IDENT
git -C <path> var GIT_COMMITTER_IDENT
```

The first line names the person whose authority the work has, and the second the bot
the clone's merge-bot config names, each with a noreply address. If either is wrong,
mend the session's settings as that rule directs, and start the session again. Never
write `user.*` to put it right: a clone's value changes the person's own commits, and
a `--worktree` value is a second copy that outlives the next correction. A commit an
agent makes with any committer but a bot is refused by the commit hooks,
in a clone whose merge-bot config is in place; they do not check the author.

### 3. Make the worktree buildable

This step applies to execution-capable profiles only. In a detected ChatGPT
Work cloud session, step 0 forbids it; missing dependencies or build output do
not trigger provisioning.

```bash
pnpm --dir <path> install
pnpm --dir <path> build
pnpm --dir <path> --filter <app> exec playwright install chromium-headless-shell
```

After the install, confirm the hooks exist: `ls <path>/.husky/_` (this repository's
`core.hooksPath` is `.husky/_`, created only by husky's `prepare` script, per worktree). A
worktree whose install failed part-way has no hooks and commits and pushes ungated in silence;
run `pnpm --dir <path> prepare` before the first commit if the directory is missing
(2026-09-27).

Run all three before any gate, work or entry. If the install says that its bootstrap was
skipped, or that the pinned shellcheck was not installed or was left to another surface, run
`<path>/.agent/setup/install-shellcheck.sh`. Why each line is scoped, and what each writes
and a gate then reads: [`references/buildable-lines.md`](../../../.agent/skills/set-up-worktree-lane/references/buildable-lines.md). A fresh worktree has
**no `.env.local`**, and the install, build, commit and push gates need none. When a job
needs the Oak API or Elasticsearch, run `pnpm agent-tools:worktree-env` in the worktree; if
permission to run it is denied, ask a person to run it. Data directories that are gitignored
(bulk downloads) do not travel; fetch them per the owning workflow rather than copying, so their
manifest vintage stays honest.

### 4. Establish residency — or decide not to enter

Issue `EnterWorktree` with the path. The platform prompts the human only for a path
outside `.claude/worktrees/` ([Claude Code worktrees documentation](https://code.claude.com/docs/en/worktrees),
since v2.1.206), so a lane cut at step 1 enters without a prompt whether or not the
owner is at the keyboard. The one worktree the tool cannot enter is ANOTHER
repository's (it enters worktrees of the session's own repository alone): operate that
one non-resident from the principal (`git -C <path>` for git, the platform's
file-editing tool on absolute paths for edits, one plain command per call — not
residency, and named as such in the lane broadcast), or have a session launched inside
it (`cd <path> && claude`,
[`worktree-residency`](../../../.agent/rules/worktree-residency.md) clause 2). A bare `cd` is not
residency, and whether it survives is not assumed; a `Shell cwd was reset` line means it did not take. Arm
monitors where you reside: at the principal before an entry, or inside the worktree once
resident — the resident arm roots its `cd` at the worktree and passes the supervisor pid
as a literal, because the isolation guard refuses runtime-computed values such as
`$PPID`; verify each monitor after any switch and re-arm what died from where you are.
The arm shapes and the guard's checks are in
[`worktree-residency`](../../../.agent/rules/worktree-residency.md) clause 4.

### 5. Verify before trusting it

| Check | Command | Expected |
| --- | --- | --- |
| The session names the author and the committer | `git -C <path> var GIT_AUTHOR_IDENT` and `git -C <path> var GIT_COMMITTER_IDENT` | the person, then the bot |
| Nothing shadows the person's name | `git -C <path> config --worktree --get-regexp '^user\.'` | no output |
| Base is clean | `git -C <path> log --oneline origin/<base>..HEAD` | only this story's commits |
| Attribution is right | `git -C <path> log -1 --format='%an / %cn'` | author and committer as the estate's committer identity rule sets them |

The second row is not optional, and a green first row cannot stand in for it: the
session's variables hide a `--worktree` value, which then names the person's own
commits, and keeps a stale value the day the shared config is corrected — which is how
a single wrong id came to sit in nine places at once.

### 6. First push carries a draft PR

Every pushed branch carries at least a draft PR from its first push that carries a
commit (`worktree-hygiene` §1). Push from the worktree, not the principal — the principal's
hooks gate the whole tree, so one seat's dirty file blocks every seat. The push has **no
time limit**: it runs where no tool timeout can end it, with its output and exit code in a
log, because a timeout kills the hook suite mid-run and leaves an ambiguous write. The seat
waits for the exit line with a Monitor re-armed at each expiry (a Monitor lasts at most 30
minutes, so the push does not run inside one), and at each expiry looks whether the push
still runs, so that a stuck one is seen.

## Related surfaces

- [`worktree-residency`](../../../.agent/rules/worktree-residency.md) — residency mechanics,
  platform-pinned; clause 8's pre-PR contamination check.
- [`worktree-hygiene`](../../../.agent/rules/worktree-hygiene.md) — lane lifecycle, the
  first-push draft PR clause, and §6 dispositions when the lane ends.
- [`bot-identity-on-third-party-systems`](../../../.agent/rules/bot-identity-on-third-party-systems.md)
  — the estate's committer identity rule: the identity this skill verifies, and the
  author and committer ruling.
- [`never-commit-to-main`](../../../.agent/rules/never-commit-to-main.md) — why lane work
  starts on its own branch in its own worktree at all.
