# Commit And Push: when a check refuses

Read this when a commit, a push or the message check was refused or warned, when a check on GitHub is red, or when the
human engineer has let a hook be skipped. It is part of [the skill `commit-and-push`](../SKILL-CANONICAL.md), whose
Invariants bind here too.

## What never opens the way

- **Skip no hook, by any means, and never propose it:** no flag, no variable, no other folder for the hooks, and no hook
  file deleted, renamed, emptied or made impossible to run. A means that is refused is a second sign to stop, and not to
  try the next. Only the human engineer starts that, and his word holds for that one commit or push alone. A standing
  ruling of his holds only in its exact scope, and only by the means that it names (`HUSKY=0`, never `--no-verify`).
  Then every check that the ruling names in the hooks' place blocks each commit. If you cannot mend a refusal, report it
  with the hook's output, make no commit or push, and go on only with work that needs neither.
- **What a check or a guard refuses is not done another way,** by hand included, unless the refusal itself names that way for
  your case. A route that loses nothing, such as a merge in place of a rebase, is no way round.
- **Before an act that rewrites history or reaches outside this repository,** read what is refused, in
  `.agent/hooks/policy.json` and under `deny` in `.claude/settings.json`, and not only after the refusal.
- **No check is loosened or switched off to get through:** no `eslint-disable`, `@ts-ignore`, skipped test, type assertion
  (`as`, `any`, `!`) or ignored error.
- **Never propose to narrow a check to the staged files,** and add no layer that only makes it pass. The worst faults show
  outside the files that changed. No shim or fallback stands in for the cure.
- **Do nothing that can lose work to get out of a refusal:** no stash, reset, restore, clean, rebase, amend or forced
  push, and no checkout of a path, whatever the purpose, pushed or not, and whatever proof there is that it is safe. The
  files are still there, and still staged. Only the human engineer's express word for that one act changes this. That he
  wants the result is not that word, and no word opens an amend, or a forced push to the default branch.

## The steps

1. **Ask which check spoke, and whether it blocks or only advises.** Read its own log to the end, and not a rerun. If it
   names a path outside your change, or a process could not start, look at the computer's load before the code. The hooks,
   the message check and GitHub's required checks block. `pnpm agent-tools:check-commit-skill-advisories` only advises,
   but for the message check that it runs last.
2. **Mend every fault that it names, wherever it is and whoever made it.** Mend the cause.
   - Leave a file that somebody is changing now to them, and tell them. In a checkout that you share, push your own commits
     from a clean worktree.
   - Mend a fault in a file that nobody is changing, and tell its owner. If the file also holds their uncommitted edits, mend
     it on disk and do not commit it.
   - If the check itself is wrong, mend the check, and do not go round it.
3. **Add each mended file again by name, then commit or push again.** That run is the proof that the checks pass, and you do
   not run the gates by hand for it. Running the one test or browser suite that failed, to see your mend work, is not a gate
   run. The checks begin again from the start, and one that has passed can uncover the next.

**A failure larger than a mechanical repair** goes to the Coordinator before any other work, or to the human engineer
where there is no Coordinator. Its cure is the next work. While the break lasts, tell the others who work here.

## Commands that mend

- **One that mends the whole repository** (`pnpm fix`, `pnpm fix:docs`, `pnpm lint:fix`, `pnpm format:root`,
  `pnpm markdownlint:root`) is only for mending what was refused, and proves nothing. It runs only while no live peer's file
  that it covers is uncommitted.
- **Otherwise mend the settled files by name:** `pnpm exec prettier --write --ignore-unknown -- <files>` and
  `pnpm exec markdownlint-cli2 --fix --no-globs -- <files>`.
- **Before `pnpm markdownlint:root`, `pnpm format:root`, `pnpm fix` or `pnpm fix:docs`,** reword each line of prose that
  begins with `+`, `-`, `*`, `1.` or `#` and a space. They can make it a list item or a heading.
- **Before you add a mended file,** read its difference: the add takes everything in it, somebody else's edits too.

## When the human engineer has let a hook be skipped

- **Record his exact words,** and hold to that one commit or push. A skip saves minutes, and one missed
  fault costs a full round on GitHub.
- **Put `HUSKY=0` on that one command,** unless he names another means. If a guard refuses it, tell him.
- **It switches off every hook, and his leave is for the hooks alone:** the default branch still takes no commit, and no
  secret goes out. So do by hand what guards those:
  - before a commit, read `git branch --show-current` and `git var GIT_COMMITTER_IDENT`, run the message check and the
    guard against a major version (below), and, once the files are added, `pnpm agent-tools:secret-scan --staged`;
  - before a push, run `pnpm agent-tools:secret-scan --remote origin --refs-file <file>`, the file by its full path, in your
    scratch folder. The file holds one line,
    `refs/heads/<branch> <your commit> refs/heads/<branch> <the remote's commit>`, with full ids (`git rev-parse HEAD`, and
    `git ls-remote origin refs/heads/<branch>` after a `git fetch origin`), and forty zeros for a branch that is not there
    yet.
  - If one of them refuses, or cannot run, make no commit or push.
- **Close a series that was committed with the hooks off** by hand, before its last commit:
  1. run the guard against a major version on every message,
     `pnpm agent-tools:prevent-accidental-major-version <file>`, the file being your own, in
     the folder that `git rev-parse --absolute-git-dir` names;
  2. add every new file, by name;
  3. run `pnpm check` on the whole tree. This is an exception to step 7 of the main page.
- **A ruling stands only if it is recorded,** names the kind of session or change that it is for and the checks that
  stand in, and says what opens it again.
- **The standing rulings for Markdown and for Claude cloud** rest on what GitHub checks. If it comes to check less than
  the hooks do, stop using them and ask him again.

## Refusals that are easily misread

- **`non-fast-forward` or `fetch first`:** the remote branch holds commits that you lack. Fetch, read them, merge
  `origin/<your branch>` as [Before a merge commit](before-a-merge-commit.md) says, and push again. Never force.
- **An advisory finding blocks nothing.** Mend what your change brought in. Record the rest, never dismiss it, and never
  answer it by skipping a hook.
- **`HELD` from the review-cost gate is a decision to make, and not a fault.** Decide whether another round is worth its
  cost. If it is, write that in the form that the refusal gives, one line for each push past the budget, in the worktree
  that pushes, and push again.
- **`gitleaks` is missing, or the scan did not pass and gave no list:** mend that first.
- **A value that looks like a secret:** run `git cat-file -t <its first nine characters>`.
  - If it prints `commit`, it is a commit id. Write only those nine characters, or take it out of a permanent document.
  - If it prints anything else, or fails, treat it as a secret: take it out, add the file again and commit again.
  - If the push was refused, or the secret scan on GitHub is red, a commit already holds the value, and a new commit does
    not take it out. Do not push that branch. Take it to the Coordinator, or to the human engineer where there is none, and
    never write the value in your report.
- **`footer-leading-blank`:** a line of the body reads as a footer. It opens with one word and a colon, often only because
  the text was wrapped there, or it holds a form such as `PR #170`. Reword or wrap it anew, and look at the start of every
  line. A warning refuses here as an error does.
- **The message check printed nothing, or only its usage:** do not test the checker with a bad message. Run it once more with
  `-F <file>`. The `commit-msg` hook reads every message too.

## On GitHub

- **On an outside contributor's pull request, put no commit on its branch.**
- **A red check is mended as above,** from the log of the check on your last head.
- **A cause outside the repository,** such as a download that was down, is not answered with a change to the code. The check
  is run again once the cause has passed, by `pr-lifecycle`.
- **A cancelled run is no result.** Push again only after the check has passed or failed on your last head.
- **A check that is missing or stuck** is for `pr-lifecycle`.
