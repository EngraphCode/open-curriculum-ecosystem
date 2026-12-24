# Commit: the wrapped footer trap, and amending

Part of [the `commit` skill](../SKILL-CANONICAL.md). Read this when a body line starts with one word and a colon or holds `token #ref`, when `footer-leading-blank` refuses a message, and before any `git commit --amend`.

**Why the message file is checked first.** The commit-msg hook runs after the whole pre-commit gate, so a
refused subject or a body line that opens `word:` (read as a footer under strict
commitlint) costs another run of that gate (five refusals across two seats, 2026-09-23 to
2026-09-25); check the message file before the gate, never after.

**First shape, `footer-leading-blank` trap (bisected 2026-06-11):** a BODY line of
the shape `token #ref` (e.g. `PR #170`) parses as a conventional-commits
footer missing its leading blank and fires this rule. Write
`pull request 170` or move the reference to the real footer. Em-dashes
and bullet shapes are innocent.

**Second shape, created by WRAPPING (bisected 2026-08-05):** a body line
that BEGINS `<word>:` — one ordinary word plus a colon — also parses as a
footer token and fires the same rule. This one is nastier than the
`token #ref` shape for these reasons (the third is history since strict mode): the wrap creates it rather than
anything you wrote (the same sentence on one line is fine); any plausible
mid-sentence word triggers it (`fixed:`, `note:`, `result:`, `evidence:`,
`cure:`), so a 100-char wrap can push one to a line start; and the preset
rates it a WARNING. Until 2026-09-20 that meant the commit landed and
`check-commit-message` exited 0 on it. Since then the `commit-msg` hook and
`check-commit-message` both run commitlint in strict mode, so a warning
(this rule or `body-leading-blank`, the preset's other one) refuses the commit
and the tool exits 1: the structural cure, made after one
seat pushed two such messages fourteen minutes apart with this paragraph already
written. **Cure for the message: scan line STARTS for `^\w+:` after
wrapping, and reword or rewrap.** A commit made before strict mode that
carries the warning stands as it is: strict mode is the cure
`no-warning-toleration` asks for, and no commit is rewritten for its message.
The Claude Code settings and the Codex rules refuse `git commit --amend`, and
the refusal is not worked around. `--amend` as a content-evolution mechanism
is owner-forbidden, absolute (2026-08-17): a seat amended one unpushed commit four times folding new substance in, and
every amend invalidated shas already published to a ticket, the comms
stream and a rapid channel, manufacturing its own correction churn.
Commits only append; the PR body maps the trail once at open (owner,
2026-09-10, verbatim: "we must NOT rewrite the shared history, all
commits happened, we are adding more or we are not" — a one-parent
commit made by mistake stays, and gains its ancestry from a further
merge commit on top). A "one
clean commit" aesthetic is a squash instinct in a never-squash estate.
