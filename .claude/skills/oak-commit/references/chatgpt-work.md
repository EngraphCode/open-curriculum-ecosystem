# Commit: the ChatGPT Work cloud fast path

Part of [the `commit` skill](../SKILL.md). Read this when the host classifies as ChatGPT Work cloud, before any package-manager, hook, identity or gate work.

## ChatGPT Work Cloud Fast Path

Before package-manager, hook, identity or gate work, use the tri-state
classification in
[`cloud-environment-routing.md`](../../../../.agent/skills/references/cloud-environment-routing.md).
When it selects ChatGPT Work, use this section instead of these parts of the
skill's main file: step 2, the message check in step 4, and step 6. It also stands instead of
`worktree.md` and the local-gate instructions in the other files. The limits in step 4 still
apply, as text. The Invariants still bind except for the
exact standing `HUSKY=0` ruling recorded in
[`no-verify-requires-fresh-authorisation`](../../../../.agent/rules/no-verify-requires-fresh-authorisation.md).

Four orders of the main file change here:

- **Step 1, the tests.** None runs here: commit when the piece is whole. The draft's `run-quality-gates` check is the proof.
- **Step 3, the render.** Do not render; say in the pull request that the copies are not rendered.
- **Steps 4 and 5, where they send you to `worktree.md`.** The message file goes in your own scratch folder. For an untrack, the
  last paragraph of `worktree.md` still holds.
- **Step 5, with the connector.** It falls away: name each file in the write.

1. Check the proposed message by hand against the table under these steps, which
   holds the preset's rules; both
   `footer-leading-blank` traps, in `footer-trap-amend.md`; and, for every message, the marks of a
   breaking change, step 5 in `change-kinds.md`. Measure the
   length limits with a tool the host already has, never by eye, and one that counts
   characters: `awk` can count bytes, and then reports an accented line as too long. This
   prints the number and length of each line over the limit:
   `python3 -c 'import sys; [print(n, len(l)) for n, l in enumerate(open(sys.argv[1], encoding="utf-8").read().split("\n"), 1) if len(l) > 100]' <file>`.
   Read
   `commitlint.config.*` and `.husky/commit-msg` as text only to confirm which
   preset and which extra hooks are live; `commitlint.config.mjs` shows only an
   `extends` entry and the hook file only names commands that cannot run here,
   so the table is the check, and no `pnpm` command
   runs in this profile. CI does not supply this check.
2. Confirm the current branch is neither the repository default branch nor a
   protected branch. Inspect the exact staged or connector content set, the
   complete outgoing diff and `git diff --cached --check` where a local index
   exists. Inspect that diff for credentials before transfer.
3. Use the configured default identity and credential without minting,
   rewriting or repairing a bot identity. The invariant for every transport:
   when the host carries the `gitleaks` binary (`gitleaks detect` needs no
   package manager), no content leaves the host that the binary has not read,
   and the scan target is exactly what the transport will carry. Local git:
   commit with `HUSKY=0` and do not push yet; between the commit and the push
   scan the outgoing commits — `origin/<branch>..HEAD` when the remote branch
   exists, and on a lane's first push, where it does not, `HEAD --not
   --remotes=origin` (the shape the estate's pre-push scan uses for a new
   remote ref) — with the options that `secrets:scan` in `package.json` names:

   ```bash
   gitleaks detect --redact=100 --config .gitleaks.toml --source . --log-opts="--remerge-diff --text --no-color <range>"
   ```

   `--config .gitleaks.toml` is the repository's own configuration, and
   `--remerge-diff --text --no-color` stands before the range so that a
   merge's own changes are read whatever git's colour setting; the exit code speaks
   of leaks alone, and a log line of level `ERR` means the scan did not finish — then
   push; a scan of the index before the commit exists reads
   none of the new content. The GitHub connector, used only when shell
   transport lacks a configured credential: the connector writes the content
   straight to GitHub and its commit need not exist at local `HEAD`, so scan
   the worktree content BEFORE the connector write (`gitleaks detect --no-git
   --source <path>`), and where the binary is absent the manual inspection in
   step 2 is the only pre-transfer check and the residual in the directive's
   step 7 stands. Connector-created commits have no local hook process and are
   covered by the same owner ruling. Only when the binary is absent is the CI
   secret scan the first scan, after transfer.
4. Open a draft PR immediately. Keep it draft until GitHub's
   `run-quality-gates` check concludes successfully on the current head. If the
   check is absent, cancelled or cannot run, stop and surface that blocker. A
   failing verdict permits no second push without a named, diff-level cause
   read from the check's own output; without one, stop and surface the blocker
   — a red gate is never probed by pushing again, and the push-cadence rule's
   "genuine conclusion" is a floor on spacing, never a licence to retry.

Never describe the static checks above as local execution or hook-equivalent
proof. `HUSKY=0` is the only authorised hook-skip mechanism in this profile;
`--no-verify` and every other spelling remain prohibited.

## The preset's rules

The defaults of `@commitlint/config-conventional`, in use in this repository. If `commitlint.config.*`
extends another preset, or adds `rules:` of its own, those hold instead.

| Rule | Effective constraint |
| --- | --- |
| `header-max-length`, `header-trim` | Header ≤ **100 chars** (the whole first line: `type(scope): subject`), no space before or after it |
| `header-breaking-change` | Header must NOT start with `BREAKING CHANGE:` or `BREAKING-CHANGE:` |
| `body-max-line-length`, `footer-max-line-length` | Each body or footer line ≤ **100 chars** (wrap manually) |
| `type-empty` | Type is **required** |
| `type-case` | Type must be **lower-case** |
| `type-enum` | Type ∈ \{`build`, `chore`, `ci`, `docs`, `feat`, `fix`, `perf`, `refactor`, `revert`, `style`, `test`\} |
| `subject-empty` | Subject is **required** |
| `subject-case` | Subject must NOT be `sentence-case`, `start-case`, `pascal-case`, or `upper-case` — effectively start **lower-case** |
| `subject-full-stop` | Subject must NOT end with `.` |
| `body-leading-blank` | Body must be preceded by a blank line |
| `footer-leading-blank` | Footer must be preceded by a blank line. A body line with `PR #170` counts as one: write `pull request 170` |
