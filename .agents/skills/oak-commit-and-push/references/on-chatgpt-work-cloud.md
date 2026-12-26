# Commit And Push: on ChatGPT Work cloud

Read this when the host classifies as ChatGPT Work cloud, before any package-manager, hook, identity or gate work, and before
anything else on the main page. It is part of [the skill `commit-and-push`](../SKILL.md).

## ChatGPT Work Cloud Fast Path

Before package-manager, hook, identity or gate work, use the tri-state classification in
[`cloud-environment-routing.md`](../../../../.agent/skills/references/cloud-environment-routing.md). When it selects ChatGPT Work, use this
section instead of these parts of the main page: step 2, the message check in step 4, step 6 (this page's own rule on
identity holds there), step 7, and in step 9 the command for the push and how it is run. It also stands instead of the
local-gate instructions on the other pages. The limits in step 4 still apply, as text. The Invariants still bind, with one
exception, the human engineer's standing ruling of 8 September 2026: only on this host, and only by `HUSKY=0`, commits and
pushes leave the hooks out, and every check below stands in their place. Invariant 8 is met by the credential that point
3 below names.

Five orders of the main page change here:

- **Step 1, the tests.** None runs here: commit when the piece is whole. The draft's `run-quality-gates` check is the proof.
- **The render of a changed skill** ("Only in this repository"). Do not render; say in the pull request that the copies are
  not rendered.
- **Step 5, for an untrack.** After `git rm --cached`, commit with no path: while the file is on disk, a commit that names
  it keeps it tracked, even where `.gitignore` lists it. Such a commit takes all that is staged, so first read
  `git diff --cached --name-status`: it must hold nothing but your change. If it holds other work of yours, commit that
  first, by path: the untrack stays staged. If it holds somebody else's, wait until they have committed, or untrack the file
  in a worktree of your own.
- **Step 5, with the connector.** It falls away: name each file in the write.
- **Step 9, the proof.** Nothing is seen to work here before the push. Say beforehand that `run-quality-gates` will show it.

1. Check the proposed message by hand against the table under these steps, which
   holds the preset's rules; both traps and the marks of a breaking change, which stand under the table. Measure the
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
   gitleaks detect --redact=100 --ignore-gitleaks-allow --config .gitleaks.toml --source . --log-opts="--remerge-diff --text --no-color <range>"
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

**The two traps that `footer-leading-blank` names.** Look at the start of every line once the text is wrapped, and reword or
wrap anew:

- a line of the body that holds `token #ref`, such as `PR #170`;
- a line of the body that opens with one word and a colon, such as `note:` or `result:`. The wrapping often makes it.

**The marks of a breaking change.** The message holds none of them, whatever the change touches: `BREAKING CHANGE` or
`BREAKING-CHANGE` anywhere, in any letter case, or a line that starts with a type, with or without a scope, and `!:`
(`feat!:`, `feat(scope)!:`). Describe such a change in the body in other words. A deliberate major version is a person's
decision.

**A change that makes the Practice more general** has its `Practice-Generalisation:` trailer beside `Co-Authored-By`, as
[its own page](when-you-commit-records-or-the-practice.md) says. Of that page, the commands do not run here.
