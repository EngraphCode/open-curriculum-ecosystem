# PR Lifecycle: before opening

Part of [the `pr-lifecycle` skill](../SKILL.md). Read this before a pull request is opened.

## Phase 1 — Before opening

1. **Divergence**: fetch the default branch and, if behind, merge it into the
   branch (`git remote set-head origin --auto`, then `git fetch origin <default>`
   and merge `origin/<default>`, where `<default>` is what
   `git symbolic-ref --short refs/remotes/origin/HEAD` prints less its `origin/`
   prefix; never a hand-typed name, since the default branch differs between
   estates). Anything coming in from the default branch is merged,
   never rebased, pushed or not, whatever a handoff or plan line says (the
   owner, 2026-10-02: "anything coming in from main must always be merged, not
   rebased, we must maintain the shared history"; a rebase rewrites commits
   that carrier pull requests, the mirror branch and ancestry proofs depend
   on). The host's mergeability reading does not follow renames across the
   merge base, so a branch that renamed what the default branch edited reads
   CONFLICTING until the default branch is merged in; the cure is the merge
   (2026-10-03).
   When the update touches agent memory/state files, author the union by hand
   per the `semantic-merge` skill — a git line-merge silently corrupts them.
   Tripwire: a conflict beyond trivial union-append on `.agent`
   continuity/state/memory files STOPS the merge and routes to your Coordinator —
   resolving it solo is how approved versions get silently reverted.
2. **Tree and gates**: working tree clean. A push whose pre-push hook ran has
   already run the full gate suite, so a clean push IS the local-green proof —
   do not re-run gates just to re-confirm it. A push made with `HUSKY=0` skips
   the hook's gates and is no local-green proof: the ChatGPT Work cloud profile
   pushes that way (its routing directive names the static checks it reports
   instead), and so does a Claude cloud push made under the fallback the
   owner's 2026-08-31 ruling now is
   (`.agent/claude-harness-integrations/cloud-environment.md`, which scopes it,
   relies on CI as the gate and names the in-session validation it keeps), and so
   does a push of Markdown alone, by [its own route](#a-markdown-only-push), which
   runs only the secret scan and the review cost gate. The identity route for a push is
   `bot-identity-on-third-party-systems`, which evaluates the ChatGPT Work
   cloud profile first: a detected Work cloud session pushes as
   [`cloud-environment-routing.md`](../../../../.agent/skills/references/cloud-environment-routing.md#chatgpt-work-cloud-profile)
   routes it (the configured credential, `HUSKY=0`, no pnpm and no bot
   minting). Every other push goes by the transport the estate's identity
   contract names (the same rule, §Action): where that is a bot,
   `pnpm agent-tools merge-bot push --branch <name>` and never a plain
   `git push`; where the checkout has no bot configured, the operator's own
   credential. The pre-push gate chain runs once per push invocation, so
   batch a branch's cures into one push rather than paying the ~3-minute
   suite once per cure.
3. **Worktree PRs**: a worktree's branch should have carried a draft PR from
   its first push that carries a commit (`worktree-hygiene` §1); this skill takes it to ready.
4. **Scope the PR for review, not for tidiness**: an artefact that invites
   deep review in its own right (a forward-design plan, a doctrine rewrite)
   bundled into a closeout PR multiplies asynchronous bot-review rounds
   without bound (a worked instance ran 5+ rounds before the bundle was
   split); give such an artefact its own PR with its own review story.
   **Owner sizing bands (2026-07-27): ~5 files changed is the NORMAL
   shape; 10 is acceptable; 20 is a problem.** The bands exist to keep
   the complexity of reviewer comments minimal — one helpful convergence
   mechanism among several (the triage rule and the round predicate are
   the others), never a substitute for them. A changeset heading past 10
   files splits BEFORE opening, while splitting is cheap — not after the
   rounds prove the point.
5. **Changeset-health check** (PDR-132, the single source): a healthy
   changeset settles within the PDR's round budget; the budget value, the
   size smells, and the archival-class exemption all live in the PDR. A
   changeset crossing the PDR's warning thresholds is re-examined for
   hidden second stories NOW — at open, splitting is cheap; over budget,
   it is expensive. The general form of this check is the
   [`proportionality`](../../../../.agent/skills/cognition/proportionality/SKILL-CANONICAL.md) gate's SCOPE
   axis; run it here when the changeset's size is genuinely in question,
   and note that its LEVEL axis also applies at open — a question standing
   owner word already answers is not an escalation.
6. **Records-class changesets state each invariant once on the FIRST push,
   with the cases as fixtures or worked instances, never as a case list.** A
   mechanism written as cases draws one finding per unhandled case per
   round, and the tail ends only when the invariant is stated (one push on
   #87, four rounds on #88, seven on #89, 2026-09-08); the review tail is the
   estate's own authoring-time check arriving late. The pre-push test: "does
   this paragraph enumerate what could be stated as a property?"
7. **Expert passes before opening remove findings from round one; they do not
   make round one empty.** Three instances (2026-09-27 to 2026-09-28): a
   pre-push pass found three edges and the pull request's later rounds found
   nothing; two expert findings were cured before another opened; a pre-open
   review of a doctrine commit found contradictions with two rules. One
   counter-instance (2026-10-01): three expert reviews passed a decision
   record's promotion and round one found the record's own unmet condition.
   The passes are worth their cost on code and rule text; a status change is
   also checked against every condition the record itself states.

**No draft waits for a ratification.** Work whose premise awaits the owner's word waits on
its ticket (on the Engraph fork, its plan node) with no commit on a worktree branch; the branch, its first commit and its draft
open together at the moment of ratification (`worktree-hygiene` §1 fires at the first
push that carries a commit, so a plan with no commit holds no draft and the two rules govern different moments).
A draft that cannot move holds a slot and ages its base (the owner retired a waiting draft;
from a handoff record).

## A Markdown-only push

The owner's standing ruling of 23 December 2026, in
[`no-verify-requires-fresh-authorisation`](../../../../.agent/rules/no-verify-requires-fresh-authorisation.md),
lets a push of Markdown alone skip the pre-push hook. Commit as usual, with the
commit hooks on. Then run this block whole, as one command, in the worktree
and on the branch to push:

```bash
bash -c '
set -euo pipefail
export GIT_NO_REPLACE_OBJECTS=1
stop() { echo "STOP: $1. Push through the hooks."; exit 1; }
other_files() { sed -E "/^:(000000|100644|100755) (000000|100644|100755) .*[.]md\$/d"; }

cd "$(git rev-parse --show-toplevel)"
branch="$(git branch --show-current)"
git fetch origin
git remote set-head origin --auto
head="$(git rev-parse HEAD)"
tip="$(git ls-remote origin "refs/heads/${branch:?}")"
base="${tip%%[[:space:]]*}"
[ -n "$base" ] || base="$(git rev-parse --verify origin/HEAD)"
[ -n "$(git rev-list "$head" --not "$base" origin/HEAD)" ] || stop "no commit to push"

found="$(git log --no-merges --no-renames --ignore-submodules=none --raw --format= "$head" --not "$base" origin/HEAD | other_files)"
[ -z "$found" ] || stop "a commit changes more than Markdown: $found"

merges="$(git rev-list --merges "$head" --not "$base" origin/HEAD)"
found="$(git diff --no-renames --ignore-submodules=none --raw "origin/HEAD...$head" | other_files)"
[ -z "$merges" ] || [ -z "$found" ] || stop "a merge is sent and the branch changes more than Markdown: $found"
for merge in $merges; do
  [ "$(git rev-parse "$merge^@" | wc -l)" -eq 2 ] || stop "$merge has more than two parents"
  git merge-base --is-ancestor "$merge^2" origin/HEAD || stop "$merge merges another branch"
  made="$(git merge-tree --write-tree "$merge^1" "$merge^2")" || stop "$merge had a conflict"
  [ "$made" = "$(git rev-parse "$merge^{tree}")" ] || stop "$merge holds an edit of its own"
done

refs="$(mktemp)"
echo "refs/heads/$branch $head refs/heads/$branch ${base:?}" > "$refs"
pnpm agent-tools:secret-scan --remote origin --refs-file "$refs"
pnpm --silent agent-tools:review-cost gate --refs-file "$refs"

[ "$(git rev-parse HEAD)" = "$head" ] || stop "HEAD moved"
HUSKY=0 pnpm agent-tools merge-bot push --branch "$branch"
'
```

If it stops, nothing was pushed: push through the hooks, or find out why. A merge
of the default branch passes only as git makes it by itself: without a conflict,
and with nothing edited into it. With a merge in the push, the whole branch must
be Markdown, the commits already pushed included. A merge of a branch not yet in
the default branch stops the block. A symlink or a submodule is not Markdown,
whatever its name.

The scan and the review cost gate are here because GitHub repeats the first too
late, after the commits have left, and the second not at all. On a Markdown-only
pull request it also skips the code legs of `pnpm check` (build, type-check,
lint, the other test suites, knip and depcruise), which do not judge Markdown;
they run on the push to `main`.

If the branch has no open pull request, open a draft at once: without one, no CI
runs. Merge only when the pull request's required checks have ended green.
