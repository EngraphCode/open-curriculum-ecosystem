# Cutting a coordination branch

A reference of the `coordination-fold` skill. A coordination branch is cut
and named with the date and base-sha6 name that the agent-tools coordination
topic mints, never transcribed by hand. No branch is cut at a fold: the next
branch is cut, in a worktree, when a session has records and no branch of work
to put them on (the owner, 2026-12-23). A cut folds nothing and deletes
nothing.

The suffix usually separates cuts from DIFFERENT base tips (a cut after a fold,
a recovery re-cut) — a probabilistic lineage signal, never a uniqueness proof
— and does not discriminate parallel same-tip cuts.

## Why the name has a suffix

Coordination branches are named `coordination/<UTC date>-<sha6>`, where
`sha6` is the first six hex characters of the base commit the branch is
cut from. The suffix is deliberate owner policy (2026-08-17, restated at
the convention break that motivated this recipe): this is a real repo
with many live checkouts, and a date-only name lets two checkouts
cutting from DIFFERENT tips mint the same branch and collide silently.
The sha suffix makes a checkout cutting from a different tip almost
always mint a different name instead — six hex characters trade
absolute uniqueness for name legibility, so distinct commits CAN share
a prefix; the suffix is lineage signal, never a uniqueness proof. It
also usually disambiguates same-day cuts and usually makes the
lineage walkable from names alone — each name carries the commit its
branch was cut from — with git the authority whenever a prefix collides.

The guarantee's boundary, stated exactly: the suffix usually
discriminates base TIPS (distinct tips can share a six-character
prefix) and never discriminates cutting INSTANCES. Two checkouts
cutting from the same `origin/main` tip on the same UTC day mint the
identical name. That case is out of this mechanism's scope by design
— the estate runs one
coordination branch at a time (the no-parallel-long-lived-branches
rule), so a deliberate second same-tip surface is a coordination event
to arrange explicitly between seats, never something the name alone
makes safe.

## The mechanism

Mint the name with the tool — never by hand, never from memory:

```bash
pnpm --silent agent-tools coordination successor-name
```

Without `--base` it prints `coordination/<today UTC>-<sha6 of
origin/main>` and nothing else; the recipe below always passes `--base`,
because the base is the repository's DEFAULT branch, derived at the moment
of use and never a literal (`downstream-checkout-never-writes-upstream-surfaces`):
on a downstream checkout whose default branch is not `main`, the tool's
own default would name the upstream mirror's tip and the cut would start
from the wrong lineage (a fork-line seat paid for this on 2026-09-06; the
cure was passing the fork's default branch explicitly). An unresolvable
ref is a typed refusal. The branch is cut into a coordination worktree of its
own, and the primary checkout stays on the default branch. Put the recipe in
a script file, since each line uses what an earlier one read, and run that
file by one plain command from any checkout of the clone:

```bash
set -euo pipefail
# A single-branch clone has no remote-tracking ref for the default branch
# yet: read the name from the remote and fetch it to an explicit tracking
# ref first (the downstream-checkout rule's recipe), then set-head.
NAME="$(git ls-remote --symref origin HEAD | sed -n 's#^ref: refs/heads/\(.*\)\tHEAD$#\1#p')"
git fetch origin "${NAME}:refs/remotes/origin/${NAME}"
git remote set-head origin --auto
DEFAULT="$(git symbolic-ref --short refs/remotes/origin/HEAD)"
BASE="$(git rev-parse "$DEFAULT")"
PRIMARY="$(git worktree list --porcelain | sed -n '1s/^worktree //p')"
NEXT="$(pnpm --silent agent-tools coordination successor-name --base "$BASE")"
NEXT_TREE="$PRIMARY/.claude/worktrees/$(printf '%s' "$NEXT" | tr / -)"
git worktree add --no-track "$NEXT_TREE" -b "$NEXT" "$BASE"
echo "branch: $NEXT worktree: $NEXT_TREE cut: $(date -u +%Y-%m-%dT%H:%M:%SZ)"
```

The script prints the branch, its worktree and the time of the cut. Make that worktree buildable
(`set-up-worktree-lane`, step 3). Once that has succeeded, run
`pnpm agent-tools merge-bot push --branch <branch>` in it, in a call of its own.

The push is the bot's, never a plain `git push`; a checkout with no bot configured pushes on
its operator's credential
([`pr-lifecycle` phase 1](../../../../.agent/skills/change-custody/pr-lifecycle/references/phase-1-before-opening.md), item 2).

Resolve the base ONCE and pass the same full sha to both the mint and
the cut: two separate resolutions of the default branch race a concurrent
fetch (name encodes tip A, branch starts at tip B), and the lineage the
name carries is then false from birth. `--no-track` keeps the default
branch from becoming the new branch's upstream.

The draft pull request opens under the bot's identity straight after the first
records commit is pushed, because GitHub refuses a pull request with no commits
ahead of its base (2026-09-27). That pull request's body gives the cut time that the
script printed, and keeps it when the fold rewrites the body: where no broadcast was
made, read the hour of the cut there. Then tell every other live seat the branch's
name, by direct message or on the canonical comms stream, so that a second session
with records uses this branch and cuts no other.

## When this fires

- A session has records, no branch of work to put them on, and no coordination
  branch is live (`git ls-remote --heads origin 'refs/heads/coordination/*'`
  shows none, or only one whose fold has merged). Where one is live, the records
  go there.
- Recovery after a broken rotation — a fresh cut is needed and the base tip is
  expected to differ from the broken branch's.

## Failure the mechanism prevents

The convention previously lived only in continuity records while the
fold skill named a different form; the first seat to read the skill
literally minted an unsuffixed name (2026-08-17, frictions register
F-161). A convention that must be transcribed is vigilance; this recipe
plus the tool make it structure.
