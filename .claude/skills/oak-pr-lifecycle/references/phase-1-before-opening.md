# PR Lifecycle: before opening

Part of [the `pr-lifecycle` skill](../SKILL.md). Read this before a pull request is opened, and for a push of Markdown alone.

## Phase 1 — Before opening

1. **Before you open, if you are behind, fetch and merge `origin/<default>`.** Run `git remote set-head origin --auto`
   and read the name from `git symbolic-ref --short refs/remotes/origin/HEAD`; never type it from memory. In a clone of one branch,
   ask `git ls-remote --symref origin HEAD`. After that,
   merge it in only as [Running a merge](running-a-merge.md) says, to cure [a conflict or a
   check](a-check-that-is-not-green.md), with [the records of a review](asking-for-a-review.md), or where a rule
   orders it, as on a coordination branch; never merely because you push. Never rebase, pushed or not, whatever a handoff or a plan says. The owner: "anything
   coming in from main must always be merged, not rebased, we must maintain the shared history". A branch that
   renamed files can read CONFLICTING until this merge is made.
   - Agent memory and state files are merged by the
     [`semantic-merge`](../../../../.agent/skills/change-custody/semantic-merge/SKILL-CANONICAL.md) skill, by hand.
   - A conflict in them beyond both sides adding lines **stops the merge**: take it to your Coordinator.
2. **Push by the skill `commit-and-push`.** A push whose hook ran is the proof that the gates
   pass: do not run them again. A push with `HUSKY=0` is no such proof. It is made only by the Markdown route below
   or as the page for your cloud host says.
   - Before it, see the change itself work, since that it compiles and lints proves nothing: a changed test runs; a command
     prints and exits as it should; a page renders and its main path is walked in a browser; a route answers; a migration
     goes forward and back; after a refactor, the tests pass and what you touched is seen to run as before.
   - What only CI, production or a schedule can run goes out with a written plan that says which later run will prove it,
     and why, and with everything outside that one point working.
3. **Every pushed branch has its draft from the first push** that carries a commit. Never base a
   pull request on another branch: a branch built ahead
   on another of your own opens against the default branch all the same.
   - List `origin/<base>..HEAD` first: this story's own commits and its merges of the base, and nothing else. While the
     parent has not landed, list against the parent. Once it has landed by a merge commit, merge the default branch in; by
     a squash, cut again and bring your own commits across.
   - Where another branch's commits show, cut a new branch from the base, bring your commits across, close the old pull
     request with a pointer to its successor, and open that.
4. **Size it for review,** by [the sizes that a plan is cut to](../../../../.agent/skills/planning/plan/references/special-cases.md#small-by-design):
   past what is acceptable there, split it before opening. Past about 300 added lines or 8 files, look for a second story in it now; records
   are exempt from this second test (PDR-132). About eight claims settle in two rounds of review. What invites a deep review, such as a design or a rewritten rule,
   has a pull request of its own.
   - **What stands alone goes first,** each piece through every check and under its own claim, unless the owner has
     asked for one push. Work has no value until it is merged to `main`. Where more are
     opened than merged, open one and merge it before the next. Record his word where he asked for fewer runs: to
     save runs is no reason of your own to hold a mend back. The mends of one review round still go together, and
     only a fault in something live goes at once.
   - **Pull requests that change the same lines, the same list or the same test block are not independent.** Put
     them in order, or say beforehand how both sides are kept: the second merge can undo the first.
   - **A stack over the same memory and state files is never merged one after another.** Keep each accepted text,
     account for every commit, and build them again as one change on the fresh default branch.
5. **In records and rules, state a rule once, as a property, with its cases as examples.** A list of cases
   draws one finding a round for each case that it leaves out.
6. **An expert's pass before opening pays on code and on rule text.** It does not make the first round empty.
   Before you change the status of a record, check each condition that the record itself states.

**No draft waits for a ratification.** Work whose premise waits for the owner's word has no commit yet; it
waits on its ticket (on the Engraph fork, its plan). Branch, first commit and draft come together once he has given it.

## A Markdown-only push

By the owner's standing ruling of 23 December 2026, a push of Markdown alone may skip the pre-push hook: "for low-risk
pushes, such as markdown files only, we run the formatter, then commit and push with HUSKY=0 and let the GitHub CI
checks be the guards". The same day we asked whether a push that changes only Markdown may still do so when `main` has been
merged into the branch without conflicts, and they said yes. The ruling allows `HUSKY=0` and nothing else, and only where every
file that the branch's own commits change is Markdown; a generated file of another kind goes through the hooks. What `main`
brings in by such a merge has passed `main`'s checks already. The question opens again when CI covers less than the local
gates.

Commit as usual, with the commit hooks on. Then run this block whole, as one command, in the worktree and on the branch to
push:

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

If it stops, nothing was pushed: push through the hooks, or find out why. A merge of the default branch passes only as
git makes it by itself, with no conflict and no edit in it, and then the whole branch must be Markdown, the commits
already pushed included. A merge of any other branch stops it. A symlink or a submodule is not Markdown.

The secret scan and the review cost gate are in the block because GitHub repeats the first too late, after
the commits have left, and the second not at all.

If the branch has no open pull request, open a draft at once: without one, no CI runs. There the checks that do not
judge Markdown are skipped; they run on the push to `main`. Merge only when the required checks have ended green.
