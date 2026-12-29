# Commit And Push: when a check refuses

Read this when a commit, a push or the message check was refused or warned, when a check on GitHub is red, when a run of
the whole repository's checks is needed that no hook makes, or when the human engineer has let a hook be skipped. It is part of [the skill `commit-and-push`](../SKILL-CANONICAL.md), whose
Invariants hold here too.

## What never opens the way

- **Skip no hook, by any means, and never propose it:** no flag, no variable, no other folder for the hooks, and no hook
  file deleted, renamed, emptied or made impossible to run. A means that is refused is a second sign to stop, and not to
  try the next. Only the human engineer starts that, and his word holds for that one commit or push alone. A standing
  ruling of his holds only in its exact scope, and only by the means that it names (`HUSKY=0`, never `--no-verify`).
  Then every check that the ruling names in the hooks' place blocks each commit. If you cannot mend a refusal, report it
  with the hook's output, make no commit or push, and go on only with work that needs neither.
- **What a check or a guard refuses is not done another way,** by hand included, unless the refusal itself names that way for
  your case. A route that loses nothing, such as a merge in place of a rebase, is no way round. A sister command, the old
  content written back, files moved aside and copied back, and a setting of your own environment all are.
  - Say once what was refused and what you wanted, and go on with all work that does not need it. If another agent started
    you, report the refusal as a finding: it is cured where it is set, by somebody who sees the whole.
  - A harmless command that a guard misread may be given in its plain form, one act in each call. Never a destructive
    command that happens to pass, and never a refused git command inside a script. A file staged by mistake stays staged:
    commit your own paths by name. A tool that is not git, refused for its shape or its name, runs from one script file by
    one plain call, inside your own worktree.
- **Before an act that rewrites history or reaches outside this repository,** read what is refused, in
  `.agent/hooks/policy.json` and under `deny` in `.claude/settings.json`, and not only after the refusal.
- **No check is loosened, narrowed or switched off to get through:** [the check stays on](#the-check-stays-on).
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
   - Leave a file that somebody is changing now to them, and tell them. If their uncommitted edits in a
     checkout that you share fail the push check, never touch that tree: cut a new branch at your branch's tip, in a worktree of its
     own (`git worktree add --no-track -b <branch>-clean <path> <branch>`), install and build there, push that branch by the
     usual push, open its draft pull request, and close the old one with a pointer to it. Its hooks run in full. The bot's
     push refuses a detached `HEAD`: never answer that with a plain `git push`.
   - Mend a fault in a file that nobody is changing, and tell its owner. In doubt whether it is settled, ask its writer first. If the file also holds their uncommitted edits, mend
     it on disk and do not commit it.
   - A file that you edit you leave clean, whoever made the fault in it.
   - If the check itself is wrong, mend the check, and do not go round it.
3. **Add each mended file again by name, then commit or push again.** That run is the proof that the checks pass, and you do
   not run the gates by hand for it. Running the one test or browser suite that failed, to see your mend work, is not a gate
   run. Run a browser suite outside the restricted sandbox from the first try: inside it the browser cannot start, which
   says nothing about your change. The checks begin again from the start, and one that has passed can uncover the next.

**A failure larger than a mechanical repair** goes to the Coordinator before any other work, or to the human engineer
where there is no Coordinator. Its cure is the next work, before anything unrelated, under a plan that he can see. While the break lasts, tell the others
who work here.

## The check stays on

Cure what a check found at its source. The check stays as strict and as wide as it was: a switch that was for now stays,
and faults pile up behind a green.

- **Never off and on again,** in a plan either. No rule lowered to a warning. No inline disable, and no exemption from the
  lint rule that bars one. No comment (`@ts-ignore`, `@ts-expect-error`) and no assertion (`as`, `any`, `!`) that silences a
  type error, which is mended upstream. No ignore entry to escape a finding. No test skipped, marked to do or made
  conditional. No CI step off, nothing taken out of the local hooks for speed, no warnings hidden from the output, and no
  check narrowed to lose one.
- **One exemption is recorded,** by the human engineer's word of 9 August 2026: a dynamic `import()` that must stay carries
  it where it stands.
- **A slow test gets no longer limit.** Mend the algorithm, or assert the structure, such as the ratio of two input sizes.
- **An unused name is used or removed,** never hidden by `void` or an underscore. The cures, and the one case where it stays,
  are in [problem-hiding patterns](../../../../../docs/governance/problem-hiding-patterns.md).
- **A cure too large for this work** has a plan of its own, with criteria, an owner and a date, and lands first, with the
  check on. Put the findings in order, never the check. To unmask a check and to cure what it shows is one piece of work.
- **Add no layer that only turns a check green,** no shim or fallback in place of the cure, and leave no warning "because the
  tests pass".
- **Never propose to check the staged files alone.** The light commit hook, over the staged and changed files, is the human
  engineer's own ruling, and the push hook checks the whole repository: the worst faults show outside the files that changed.
- **Only he lets a check be left out, replaced, narrowed or loosened,** by a recorded ruling. An agent does not start,
  propose or widen one. The ruling names the class of session or change, the checks that stand in, which carry every check
  of the original at its scope, and when it opens again. Inside that exact scope the ruling governs.
- **To make a check stricter,** or to correct a wrong setting so that it still refuses every real breach, is not loosening it:
  [changing a check](changing-a-check.md).
- **A check that is allowed to fail is repaired or removed.** Any failed check is a real failure: a red that is expected
  hides the red that is not.

## A warning

A warning is cured at its cause in the same piece of work, as an error is, in every system that this repository can
influence: builds, checks, monitoring and the host's logs. Two build warnings were once noted for the next step, and the
next deployment failed on every request.

- **Ask what produced it,** and where the same shape stands unflagged. Never note it and go on. "Gates green" is false where
  any gate printed one.
- **If you cannot cure it now, raise it to an error in the same commit.** If it shows a larger piece of work, also write that
  plan, with its scope, criteria, owner and date, and link it in the pull request.
- **A third party's warning that cannot be cured here** is recorded with its source, and decided on in the
  next session. One that keeps coming back says that the dependency needs an update. Where another system's warning can only
  be silenced, silence that one place, with the reason beside it, and never the whole rule.
- **Where nothing shows that it does harm and it goes to the human engineer,** put the choice "leave it until there is evidence
  of a problem" to him beside the cure. That choice is his, never an agent's. One that he has left is raised again only when
  a problem traces to it.

## A whole run that no hook makes

The hooks and CI run the whole repository's checks. Beside them no run is made by hand, and none to have a result to give.
For a whole run that neither will make:

- **One at a time in one working tree.** The others there wait, and use its result. Separate worktrees may run side by side:
  two on one computer, three at most.
- **Look first whether somebody has started,** then say that you start, in which tree and for how long.
  `pnpm agent-tools:gate-slot status` shows only the runs that took a slot.
- **Then say the result with its commit id,** and the first fault if it is red. After twice the time said, with no result,
  another may take over, and says so.
- **It rebuilds the built tools that others run from,** and may delete them first. In the primary checkout every live session is
  a user of them.
- **Say "green" of the whole only from a run of the hook or of CI over its full scope,** and name that run. Where neither has
  run, claim no green. A gate that ran on a part speaks for that part, and so does its warning
  count: do not take over the narrower reach of somebody's earlier run.
- **Ignored, generated and nested files are passed over in silence** by most checks. Before you call them clean, run the check
  that fits them from inside their folder, and name what it covered. This is no gate run, so it may be made by hand.
- **Cancelled is no result,** and no result is reported for a head that has been replaced.
- One file, or the checks of one workspace, is no whole run, and a session alone waits for nobody.

## Commands that mend

- **One that mends the whole repository** (`pnpm fix`, `pnpm fix:docs`, `pnpm lint:fix`, `pnpm format:root`,
  `pnpm markdownlint:root`) is only for mending what was refused, and proves nothing. It runs only while no live peer's file
  that it covers is uncommitted.
- **To check the files that you wrote,** by name and as the gate does: `pnpm exec prettier --check --ignore-unknown -- <files>`,
  and for Markdown `pnpm exec markdownlint-cli2 --no-globs -- <files>`.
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
  - Never exempt the line or the file from the scan: it is then never read again, and a real secret in it goes through.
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
