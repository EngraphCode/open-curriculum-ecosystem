# Agent Hook Policy

This directory contains the canonical agent-hook policy for this
repository. Hooks follow the same canonical-first pattern as rules and
skills: policy lives here, shared runtime lives in a workspace-owned command,
and thin native activation lives in platform config.

## Current Status

**Guardrails, identity, and an observer**: the hook layer is intentionally
narrow.

- `preToolUse` — natively enforced for Claude Code Bash calls by invoking the
  single prebuilt policy dispatcher
  (`agent-tools/dist/src/hook-policy/pre-tool-use-dispatch.js`) through the
  verdict shim `.claude/hooks/run-pretooluse-guard.mjs`; blocks
  shell commands that bypass safety guardrails or destroy history (force-push,
  hard reset, `--no-verify`)
- `preToolUseContent` — natively enforced for Claude Code Edit/Write calls
  through the same verdict shim and the **same dispatcher artefact** (the
  three matchers — Bash, Edit, Write — share one artefact; the dispatcher
  routes each payload by shape to the Bash or content policy); blocks a
  subagent's change to a protected file, the
  path-agnostic owner-approval marker and path-scoped doctrine block groups
  (see "Content guard: concept-grouped doctrine blocks" below)
- `PreCompact` observer — natively registered for Claude Code compactions; an
  observer, not a guard, with no key in `policy.json` (see "PreCompact
  observer" below)
- Codex identity context — a separate native `SessionStart` surface activated
  through the thin `.codex/hooks/practice-session-identity.mjs` adapter; it
  injects the PDR-027 identity block and remains soft/fail-open
- Claude Code `PreCompact` observer — a never-blocking OBSERVER, not a guard,
  activated in `.claude/settings.json` (it has no key in `policy.json`): it
  records what the harness sends at a compaction to a git-ignored log under
  `.claude/logs/` and prints nothing on standard output. It is written in
  TypeScript and run from the built `dist`, through the `log-hook-errors.sh`
  wrapper. What it guarantees is stated once in the TSDoc of `agent-tools/src/bin/claude-pre-compact-observe-hook.ts`; the
  contract it has observed is recorded in
  `.agent/memory/executive/cross-platform-agent-surface-matrix.md` §Hook
  Support. Retire it when a `PreCompact` gate replaces it
- `preCommit` — documented policy only; quality-gate reminders already
  live in the workflow and review surfaces

**Activation order** (learned 2026-09-12): land
`.agent/hooks/policy.json` first, make sure `agent-tools/dist` is built
(the `postinstall` bootstrap does it), and only then wire `hooks` into
`.claude/settings.json`. The guard fails closed and reloads the moment the
settings file changes, so in the other order every Bash, Edit and Write
call is refused until the policy file exists. New hooks are written in
TypeScript, with no hand-authored shim (the
`PreCompact` observer above, run from the built `dist`, is the worked instance;
the owner's word of 2026-09-16: a shim is a last resort), and the surviving hand-authored
`.mjs` shims are deletion candidates, not templates.

**The tracked settings hold no `ask`**: each command is allowed or refused. An
`ask` stops a session that nobody attends, and a targeted refusal is passed by a
shortened option. Every session must be able to
push without the human engineer. Sort a command that leaves the list by its forms: those that
keep work are allowed, those that discard it are refused. Where safety hangs on
the arguments, refuse the whole command until a guard reads arguments, since the
settings match only its beginning.

The Codex identity hook does **not** activate the canonical `sessionStart`
grounding reminder in `policy.json`, and it does not enforce the canonical
destructive-command or content policy. Those guards remain Claude Code
`PreToolUse` activations until the Codex enforcement vertical is implemented
and verified.

## Policy Spine

The hook layer follows a small Policy Spine. The layers are not peers.

1. **Canonical policy** — `.agent/hooks/policy.json`
   This is the authority for what the repo intends to allow, block, or
   describe.
2. **Native activation** — platform config such as `.claude/settings.json` or
   `.codex/config.toml`
   Tracked project config may activate only supported canonical policy. It
   does not redefine the policy. Hooks that activate no policy are
   registered here without a policy key: the `SessionStart` identity
   adapters (Claude Code and Codex), which add session context (after a
   compaction, Claude Code's also tells a main session to identify its role,
   read its definition again and take the regrounding steps); the Read and `UserPromptSubmit`
   secrets scans, which block a read or a prompt that holds a secret; Claude
   Code's `UserPromptSubmit` session-title hook
   (`agent-tools/dist/src/bin/claude-session-title-hook.js`, through the
   `log-hook-errors.sh` wrapper), which sets the session's title and
   decides nothing; and the `PreCompact` observer, which observes and never
   decides.
3. **Workspace-owned runtime** — the single prebuilt
   `agent-tools/dist/src/hook-policy/pre-tool-use-dispatch.js` dispatcher
   artefact, shared by the Bash, Edit, and Write matchers and invoked through
   the verdict shim `.claude/hooks/run-pretooluse-guard.mjs` by the native
   activation (the `pnpm agent-tools:pre-tool-use-dispatch` script remains as
   a manual / diagnostic entry point to the same TypeScript source).
   The runtime enforces the active policy for the supported native surface.
4. **Explanatory mirrors** — this README and the cross-platform surface matrix
   These must describe the live arrangement, but they never override it.

Failure semantics:

- `override` — a higher-authority canonical layer wins
- `prune` — a missing native surface removes a local activation path without
  changing canonical intent
- `block` — the runtime or validator rejects an unsafe or incoherent state

## Bash guard: match kinds

`preToolUse.blocked_patterns` guards Bash commands. Each entry names a
`pattern` and, optionally, how it matches (`match`):

- `token-subsequence` (the default) — the pattern's tokens appear in order
  among the command's tokens, so `git push --force` catches
  `git push origin HEAD --force`.
- `substring` — a whitespace-stripped, case-insensitive substring, for shapes
  that hide inside one quoted token (a fork bomb).
- `regex` — a case-insensitive regular expression over the raw command, for
  fingerprints that must anchor on a token boundary.
- `argv` — the invocation's PARSED options: the pattern names a command, its
  subcommand and the options the invocation must carry (`git reset --hard`,
  `git worktree remove --force`, `rm -rf`), and the matcher resolves the
  invocation's flags the way the command's own parser does — a long option by
  exact name or unique prefix (`--h` is `--hard`; `--m` is ambiguous and
  selects nothing), short flags split or clustered in either case (`-r -f`,
  `-Rf`, `-rvf`), a spelling that stands for two options met on the same set
  (`git branch -D` is `--delete --force`), an option value never read as a
  flag (`-Skey` is one option; `-e pattern` takes its word), a later option
  cancelling the one it overrides (`git add --all --no-all`), a removal with
  `-f` read as forced whatever interactive option follows, options in any
  position, nothing after `--`. A pattern may also name an operand the
  invocation must carry (`git add .`); one that ends in `*` is a prefix, so
  `git push :*` is a push with a refspec that deletes a remote branch. A
  subcommand whose option table is empty is matched whole, by its name alone
  (`git restore`, `git send-pack`). One `argv` entry therefore names a destructive MODE rather
  than one spelling of it; the option tables live beside the matcher in
  `agent-tools/src/hook-policy/`, and a pattern the tables cannot parse fails
  the canonical-policy test at the push gate.

  What `argv` sees: the words as the command receives them (quotes removed,
  so `rm '-rf'` is a forced removal and `"rm -rf"` is one word that invokes
  nothing; the ANSI-C `$'…'` form is a quote whose escapes are decoded; a
  backslash-newline continues the line; a redirection and its target are the
  shell's, so neither is an operand, wherever it stands); one shell segment at a time
  (`&&`, `||`, `|`, `;`, `&`, newline, a bare parenthesis — so a function
  body and a brace group on their own lines are read, while a here-document
  body is the command's data and is dropped, except the substitutions the
  shell runs in a body whose delimiter is unquoted); the
  first few words in a segment whose basename is the command, in any
  position (`/bin/rm`, `sudo rm`, `xargs rm`, `find -exec rm`, `env -i rm`;
  a `.exe` or `.cmd` suffix and a backslash path name the same command),
  except a word that is another known command's own subcommand (`git rm` is
  read by git's table, as an entry of its own), and a segment with more than
  eight such words is refused;
  git's own options before the subcommand, each one the tables hold stepped
  past as git does, and each one they do not hold read both with and without
  the next word as its value, the invocation refused when either reading
  matches or when more than eight readings name the subcommand (an invocation
  whose `-c` or `--config-env` sets an `alias.`, `include.` or `includeIf.` key
  is refused whatever it names);
  a command substitution's body, unquoted or double-quoted (`OUT="$(…)"`,
  balanced past quoted parentheses), and the script a shell interpreter is
  given (the `-c` operand of the sh-like shells, every operand of `eval` and
  `ssh`; quoted, escaped or ANSI-C quoted, however many words precede the
  interpreter — a path handed to `bash` without `-c` is a file) as nested
  commands, two levels deep; a comment dropped. What it does not see, by design:
  variable, tilde and brace expansion (`rm $FLAGS dir`), shell aliases, shell
  functions, git aliases set in a configuration file, git configuration given
  by environment variable, nesting past two
  levels, and any other command with the same effect (`find -delete`, a
  scripting language, `rimraf`). A built guard that does not know an entry's
  kind, or lacks its option table, reads its literal spelling under the default
  mode until the rebuild. The guard's promise is PDR-044's
  innate immunity — fast, broad accident prevention that "never silently
  misses a known pathogen" — not resistance to a bypass sought on purpose; a
  seat that wants a destructive effect and hides it behind an expansion has
  left the class the guard exists for. Claude Code refuses a call whose guard
  runs past its timeout, so matching is linear in the command line: its cost
  is never driven by the input it judges. Adoption prices each entry's false
  positives (PDR-044 licenses them): an `rm -rf` entry also blocks
  `pnpm rm -r --force <pkg>`, a real package-manager command.

- `invocation` — the same matcher as `argv`, under a kind name that an older
  build reads as the default mode.
- `env-file-print` — a command that would print the contents of an env file
  (`.env`, `.env.local`, …): one that prints the files it is given, or one
  that reads the file as its input. A template is allowed (a name that ends in
  `.example`, `.sample` or `.template`), and so are a git exclusion pathspec
  (`:!*/.env*`), which names no file to read, and loading, copying and listing
  an env file and counting its lines (`grep -c`, `wc -l`). The pattern is the
  plain spelling, for an older build.
- `environment-print` — a command that would print the whole environment, values
  included: `env`, `printenv`, `set`, `export`, `declare` or `typeset` with
  nothing named, on its own, into a file or into a pipe that keeps the values
  (`env | sort`), and a whole `process.env` or `os.environ` printed by code on
  the command line. A command that names its variable is allowed, and so is a
  pipe that searches (`grep`), counts (`wc`) or keeps the names alone
  (`cut -d= -f1`). A search that prints the lines it does not match (`-v`), or
  whose pattern is empty or `.`, keeps the values. The pattern is a label, which
  an older build finds in no command.
- `hooks-path-change` — a command that would change `core.hooksPath`, the
  setting that says where git finds its hooks: `git -c` or `--config-env` with
  that name, `git config` that sets or unsets it in any file or removes or
  renames the section `core`, and a `GIT_CONFIG_KEY_<n>` or
  `GIT_CONFIG_PARAMETERS` variable that names it. The name is read in any case,
  as git reads it. Reading the setting (`git config core.hooksPath`, `--get`,
  `git config get`) is allowed, and so is an install, whose own process sets it.
  The pattern is a label, which an older build finds in no command.
- `push-empty-source` — a `git push` whose refspec has only expansions before its
  colon (`"$SRC:topic"`, `"$(…):topic"`): if they are empty, the push deletes the
  remote branch. A variable that the same line gives such a refspec is refused with
  it (`B="$SRC:topic"; git push origin "$B"`). `"${SRC:?}:refs/heads/topic"` is
  allowed, since it stops the shell when `SRC` is empty; so are a source with a
  written default (`${SRC:-HEAD}`) and one with written text, such as `HEAD`, a
  commit id or `refs/heads/$BRANCH`. The pattern is a label, which an older build
  finds in no command.
- `push-variable-deletion` — a `git push` of a variable that the same line gives a
  value beginning with a colon (`B=:topic; git push origin "$B"`), which is a
  deletion. The pattern is a label, which an older build finds in no command.
- `primary-branch-switch` — a command that switches the branch of the clone's
  primary checkout (the clone itself, not a linked worktree), or overwrites a file
  there: `git switch`, `git checkout` of one word, which may be a branch, a commit
  or a path, their options that make a branch or detach, and `gh pr checkout`
  without `--worktree`. A return to the default branch by its name
  (`refs/remotes/origin/HEAD`, else `main`) is allowed, and so is
  `git checkout HEAD`. The command is judged by the folder it runs in: the
  payload's `cwd`, followed through `cd` and `git -C` in the order of the line. So
  it is allowed in a linked worktree and in another repository. The pattern is a
  label.
- `gh-owner-write` — a `gh` command that could write to GitHub with no token of
  its own, so that the write would appear under the name of the person signed in
  to `gh`. The default is closed: a `gh` command is refused unless a non-empty
  `GH_TOKEN` stands on it or is exported before it in the same line, or it is a
  read. A review is a write like any other: under a person's name it is theirs to
  give. The reads are listed in
  `agent-tools/src/hook-policy/gh-reads.ts`; a `gh api` request is read by its
  method, fields and GraphQL document (`gh-api-request.ts`). A token that a
  command substitution gives in place (`GH_TOKEN="$(…)" gh …`) does not count,
  since a failed mint leaves it empty; one given to a variable
  (`token=$(…)`) counts once the line has read its length (`${#token}`).
  A `gh auth` command is judged the same whatever token is set, and is refused
  where it would print the stored credential: `gh auth token` passes only as the
  whole value of an assignment that stands alone (`op=$(gh auth token …)`). Of
  `gh auth`, only `status` and a `token` captured so pass: any other is for the
  signed-in person to run. `gh config get oauth_token` is not a listed read.
  `gh` counts only as the command word, after assignments, shell keywords and
  wrappers such as `env` and `xargs`. A `gh api` request that `xargs` adds words
  to is a write; with `-I`, it is a read where the mark stands inside a word, as in
  `xargs -I{} gh api repos/<owner>/<repo>/pulls/{}`. A `gh auth` or `gh config`
  command that `xargs` starts is refused, and so is `gh` with no command of its
  own. Nothing is refused in a clone with no
  `.github/merge-bot.json` at its primary checkout, which has no bot to write
  as. The pattern is a label, which an older build finds in no command.
- `gh-closed-write` — a `gh` command that writes to a repository that this clone
  closes for writes, whatever token it carries. The list is the clone's own, in
  `.github/closed-repositories.json` at its primary checkout, which is not
  tracked; the template is `.github/closed-repositories.json.example`. With no
  file, or no list in it, nothing is refused. Where the file cannot be read or is
  malformed, nothing more is refused either, and the guard says so on each `gh`
  write. The repository is read from `--repo`, a `GH_REPO` before the command, a
  GitHub address straight after a `pr`, `issue` or `repo` command, or the path of
  a `gh api` request, in any letter case. A write that names none is refused where
  this clone has a remote for a closed repository. The
  bot's `merge-bot gh` and `merge-bot mint-token`, started as its usage shows, are
  read by their `--repo`. A listed read passes, and so does a write to any other
  repository. The pattern is a label, which an older build finds in no command.
- `hooks-cannot-run` — a `git commit`, `merge`, `cherry-pick`, `revert` or `push`
  in a checkout that keeps hooks in `.husky/` and does not have them installed.
  The refusal gives the command that installs them, `pnpm --dir <checkout> prepare`.
  A form that makes no commit is not judged: `--help`, `--abort`, `--quit`,
  `--no-commit`, `--squash`, `--ff-only`, and the `--dry-run` of a commit. The
  checkout is that of the folder the command runs in, followed through `cd` and
  `git -C`. husky's own switch, `HUSKY=0`, is followed. What is staged makes no
  difference: where the install itself fails, mend its files on disk, install the
  hooks, then commit. The install reads the files on disk, so it needs no commit
  first. The pattern is a label, which an older build finds in no command.
- `unbounded-wait` — a command that would wait with no end: a `while`, `until` or
  `for ((;;))` loop with a `sleep` in it that neither a count nor a clock stops,
  `watch`, and a `tail` that follows (`-f`, `-F`, `--follow`). Allowed are what
  `timeout` runs with a limit (nought and `infinity` are none), a loop over a list or
  over the lines that `read` takes, and a loop that compares `SECONDS`, the time that
  `date` gives in a format, or a variable that it counts. The comparison stands in the
  loop's condition, or decides a `break`, `exit` or `return`: just before it, or as the
  condition of the `if` that holds it. Where that cannot be told, the loop mostly passes; a way
  out in an `if` or in braces is always told. More
  than 50 loops in one another are refused unread. Not seen are a loop in a script file
  or in a here-document that a shell reads, and `gh pr checks --watch`, `gh run watch`
  and `gh event listen` with no time limit. Only the Bash tool is judged, and not the
  host's Monitor. The pattern is a label, which an older build finds in no command.

**Text a shell may run.** Where a command in the line runs text it is given
(a shell, `eval`, `ssh`, `su`, `source`, `trap`), or makes a file executable
(`chmod`), the `argv`, `invocation`, `env-file-print`, `hooks-path-change`,
`gh-owner-write` and `gh-closed-write` entries also read all of the line's text as commands: quoted strings,
here-strings and here-document bodies. So a script on a shell's standard input
is refused as the same command typed plainly is, and so is a script written to
a file and, in the same line, run by a shell or made executable.

The three string kinds stay beside `argv`; which entries move onto it is a
policy decision taken entry by entry.

## Content guard: concept-grouped doctrine blocks

`preToolUseContent` guards Edit/Write content. It has three surfaces:

- `protected_files` — the files that no subagent creates, edits, deletes or moves
  (PDR-003), read for a Bash command too; see "Protected files" below.
- `blocked_patterns` — the path-agnostic owner-approval marker; only the
  project owner may author it.
- `scoped_blocks` — path-scoped doctrine block **groups**. Each group gathers
  the surface patterns for one **concept**, so the citation and the reappraisal
  are authored once per concept rather than once per pattern:

  ```jsonc
  {
    "concept": "expediency-hedging", // names the pattern family
    "kind": "literal", // or "regex"; group-level
    "patterns": ["carve out", "good enough"],
    "include_paths": ["**/*.plan.md"],
    "exclude_paths": ["archive/"], // optional
    "excludes_inline_code": true, // optional; regex groups
    "excludes_lines_with": ["(historical reference)"], // optional; regex groups
    "excludes_other_repositories": true, // optional; this repository's files only
    "citation": "PDR-044; principles.md §...", // the doctrinal anchor
    "reappraisal": "Re-assess whether the design is uniform ...", // positive direction
  }
  ```

  `kind` and the `excludes_*` options are group-level — every pattern in a group
  shares them. A path-scope entry takes one of three forms: a substring of the
  file path (`archive/`), a `**/*` suffix (`**/*.plan.md`), or a root-anchored
  path led by `./` (`./.agent/memory/`), which matches from the repository root
  only, so a nested copy of an exempt path cannot claim its exemption; the
  whole-tree gates that reuse the scoping (lineage names, machine-local paths)
  read the same forms. For the write-hook the root is the session's project
  directory (`CLAUDE_PROJECT_DIR` when set, else the policy's own checkout), so
  a write into another checkout matches no root-anchored exemption and the
  block fires; an absolute path is read with its `..` segments resolved, so a
  path that climbs back out of an exempt directory is scoped where it lands; an
  `apply_patch` path is relative to the payload's `cwd` and is resolved against
  it before scoping, and without a `cwd` it claims no root-anchored exemption
  either: the anchor fails closed, never open.

  `excludes_other_repositories` is for a concept that governs only this
  repository's own files, such as `lineage-name`: another repository's files
  may name what this one must not. A repository is known by its common git
  directory, which every worktree of it shares, so this repository's worktrees
  stay guarded wherever they sit on disk; two common directories are compared
  by identity on disk (device and inode), never by spelling. The walk starts
  where the file really is, following symbolic links, and a git directory
  counts only when git itself would accept it: a valid `HEAD` of its own, and
  `objects/` and `refs/` directories git can enter in its common directory.
  The write-hook drops the group only for a file it positively finds in another
  repository. Anything else keeps the group
  (`agent-tools/src/hook-policy/repository-identity.ts`): a file in no
  repository; a `.git` entry git would not accept, where the climb stops; a
  `.git` entry or `commondir` it cannot read; a link on the path that leads
  nowhere yet, since the write lands wherever it points; a file with another
  hard link, which a path in any repository may share; a path deeper than its
  climb; a path it could not place; or a session root whose own repository it
  cannot tell. A move's source, and a Write's prior content, are read only as
  regular files, never waiting on a pipe, and one request's reads share a byte
  budget, so no read holds the hook past its timeout. The whole-tree gates
  read only this repository's tracked files, so the option never changes what
  they find.

**The deny message carries the reappraisal.** When a group fires, the message
names the concept the matched text is a fingerprint of, states the `reappraisal`
(the positive direction the firing signals), adds the meta-instruction that the
firing is about the concept and not the wording, and ends with the `citation`.
This is the content of PDR-044 §Innate immunity (as amended 2026-06-07): a block
that only says "no" leaves the agent to find a synonym and route around it; a
block that says "no, and here is the concept to reappraise" triggers the right
response. Detection — whether a block fires — depends only on `patterns` +
path-scope + the added-not-in-prior check, never on the `reappraisal`.

**`reappraisal` is enforced at the push gate and in CI, not at load time.** The load-time
schema (`agent-tools/src/hook-policy/types.ts` `ScopedContentBlockGroupSchema`)
leaves `reappraisal` optional, so a missing value never throws and fails the
guard closed — which would brick the worktree on a stale-`dist`/new-policy
mismatch. Presence is enforced where blocking is safe instead: the
`validate-policy-reappraisal` repo validator
(`agent-tools/src/validators/policy-reappraisal/`), wired into
`repo-validators:check`, fails the push and the CI run if any group lacks a
non-empty `reappraisal`. The deny builder defaults a generic reappraisal as a
runtime safety net if one is ever absent.

### Protected files

`protected_files` lists files and folders, each from the top of a checkout. The
guard refuses a subagent's Edit or Write of one, and a patch that adds, updates,
deletes or moves one, before any content is checked. It also refuses a subagent's
Bash command that deletes or moves one, by `rm`, `unlink`, `mv`, `git rm` or
`git mv`, that edits one in place, by `sed -i` or `perl -i`, or that writes
over one or adds to it, by a redirect such as `>` or `>>`, `tee` or `cp`.

- **Who acts** is told by `agent_id` in the payload, which Claude Code gives for
  a subagent's call and not for a main session's. `agent_type` does not decide: a
  main session started with `claude --agent <name>` has one too, and it is let
  through. An `agent_id` that is empty or not a string counts as a subagent's.
- **Which file** is read from the top of the checkout that holds it, so the
  primary checkout and every worktree of this repository are covered, wherever
  they lie. The path is judged as written and where it really lies, links
  followed, without regard to letter case. A file in another repository or in
  none is let through.
- **In a command**, each path is read from the folder the command runs in, after
  `cd` and `git -C`, in a script given to `sh -c` and in a substitution too. A
  folder that holds a listed file, a `*` that covers one, and the place where a
  move or a copy ends are judged as well. For a deletion or a move, a link is
  judged where it stands, since the command deletes or moves the link and not what
  it leads to; a redirect, `tee` and `cp` are judged through a link. A dry run of
  `git rm` or `git mv` passes.
- **An edit of what a search finds**, such as `git grep -l old | xargs sed -i …`,
  is refused when the search can find a listed file: a `git grep`,
  `git ls-files`, `grep`, `rg` or `find` that starts in a folder holding one, and
  whose output goes to the edit by a pipe, a loop, a substitution or
  `find -exec`. A search that only prints is let through. So is one that starts in
  a folder that holds none, keeps to another type of file (`'*.ts'`), or leaves
  every listed place out; the refusal gives a `git grep` that leaves them out,
  built from the list. No file is searched: the line alone is judged, so a search whose hits would all be free is refused too.
  A loop that edits each file of a `*` is judged by that `*`.
- **Where the checkout cannot be told**, a path is refused when any part of it
  reads as an entry of the list; a path with a variable is refused when it carries
  a listed name. An edit of a path whose real place cannot be told is refused. The
  refusal then says that the place cannot be told, and how to name the file.
- **An entry** is a plain path, such as `AGENTS.md` or `.agent/rules/`. One that
  could name nothing (a leading `/` or `./`, a `..`, a `*`, a backslash, space
  at either end) makes the list malformed.
- **A malformed list** stops a subagent's edits, with a message that names
  `policy.json`. A main session's edits and every Bash command still work, so
  that the list can be mended.

A subagent may still render, stage and commit an edit that a main session made,
and merge the default branch. A change that its task needs, a deletion and a
merge conflict inside a protected file included, goes to the Coordinator, who
makes it in the subagent's worktree.

## Build-Artefact Freshness

The native activation invokes a **prebuilt** artefact
(`agent-tools/dist/src/hook-policy/pre-tool-use-dispatch.js` — one dispatcher
serving the Bash, Edit, and Write matchers), not the
TypeScript source. The PreCompact observer
(`agent-tools/dist/src/bin/claude-pre-compact-observe-hook.js`) is a second
prebuilt artefact under the same two freshness points, and the session-title hook
(`agent-tools/dist/src/bin/claude-session-title-hook.js`) a third. Where the
session-title hook is not built, `node` exits 1 at each prompt: the wrapper logs it in
`.claude/logs/hook-errors.log`, and the prompt goes on, since only exit 2 blocks
one. `dist/` is gitignored,
so each artefact is materialised by the build, and its freshness is
guaranteed at two points:

- **Install** — the root `package.json` `postinstall` builds `agent-tools`, so a
  fresh clone has the artefact before the first agent session.
- **Push** — `.husky/pre-push` runs `pnpm check`, which runs `build`
  (turbo-cached, a no-op when the guard source is unchanged), so pushed
  guard-source changes are compiled. The commit hook runs no build.

**Invariant:** after editing a hook-guard source file
(`agent-tools/src/hook-policy/*.ts`, `policy-loader.ts`, or any other source
the dispatcher imports, such as `agent-tools/src/core/bounded-read.ts`) or the
observer's source (`agent-tools/src/claude/pre-compact-observe/` or
`agent-tools/src/bin/claude-pre-compact-observe-hook.ts`), run a build
(`pnpm agent-tools:build` or any `turbo build`) before
relying on the hook in the active session — until then the running hook
executes the previously-compiled artefact. A stale guard still reads the current
`policy.json`, so a pattern added there is enforced at once if the build knows
its match kind and holds its option table. Until the next build, a guard that
lacks either matches the pattern's words, and a change to the guard's own code
has no effect.

**A guard older than its policy says so.** Where the policy holds an entry of a
kind that the build does not know, a command that passes carries a note, for the
person and the agent: which kinds those are, in which checkout, and the command
that ends it, `pnpm agent-tools:build` there. In a checkout that others share, tell
the coordinator, who says who builds. An entry of such a kind is matched by its
pattern's words alone, every other entry is judged as usual, and being out of date
refuses nothing by itself. The note is given once to each session, for each build and
set of kinds: `.claude/logs/guard-unjudged-kinds.json` in that checkout keeps the
sessions told, and starts afresh when the build or the kinds change. Two sessions told
at the same moment may leave one to be told again. Where the hook's input names no
`session_id`, or something else stands in that file's place, each such command carries it.

A guard answers in one of two ways when it runs cleanly, both with exit 0. A
refusal is one JSON line on stdout with `permissionDecision: "deny"` and its
reason. A pass leaves stdout empty, unless it carries a note: it makes no permission decision, so the
host's own rules, prompt and automatic check apply. A pass also writes
`[hook-policy] no policy match` to stderr, as a sign that the guard ran. Claude
Code shows that line to neither the person nor the agent; it keeps it in its debug
log and in the session's transcript file. What Copilot CLI does with an empty
stdout has not been observed.

The shim `.claude/hooks/run-pretooluse-guard.mjs` takes control of the verdict
when the artefact does not run cleanly — something a direct `node <guard>.js`
cannot do (a direct `node <missing>.js` exits 1, a hook failure, which these
registrations turn into a refusal: it names no repair, and it refuses the build
too). It splits the two artefact-failure shapes:

- **Present but broken** — the guard is built but crashes, is killed, fails its
  module load, or is called with no path: the shim **fails closed** (exit 2),
  blocking the tool call. A built guard that misbehaves is a suspicious signal.
  The message names the guard, where one was given, how it failed and the
  repair.
- **Not built** — the artefact is missing (a fresh checkout before install, or a
  branch switch / deleted `dist`): the shim **fails open** (exit 0) and lets the
  call proceed. Blocking here would brick the worktree — it would block the very
  install and build needed to build the guard, an unrecoverable catch-22. The
  allow is loud, not silent: the shim prints one JSON object, alone on stdout,
  with a warning that names the artefact, the checkout and the rebuild commands. Claude Code
  shows its `systemMessage` to the person and gives its
  `hookSpecificOutput.additionalContext` to the agent, subagents included. It
  never carries a `permissionDecision`, so the person's permission prompt stands.
  The warning is also appended to `.claude/logs/hook-errors.log`, the durable,
  auditable record, and written to stderr, which Claude Code shows to neither on
  an allow. What Copilot CLI does with this output has not been observed.

### When a guard fails

A guard that cannot start, crashes, times out or returns invalid output blocks
the tool call (owner ruling, 2026-12-22; ADR-223, guard-failure amendment). The
Bash, Edit and Write registrations carry `"onFailure": "block"`, which needs
Claude Code 2.1.295 or later, and `validate-pretooluse-guard-routing` fails when
one lacks it. The guard also refuses the agent's own commands, so a person makes
the repair, in an ordinary terminal in the checkout whose guard failed. Where
the list says to rebuild, run these two commands in order; `--force=true`
builds the guard anew, because the cache can restore the one that failed:

```bash
pnpm install
pnpm exec turbo run build --force=true --filter=@oaknational/agent-tools
```

- **The message says `PreToolUse guard failed`** — do the repair it names.
- **The message says `failed; blocking because onFailure is "block"`** — the
  shim did not run, or the hook's output was invalid. Read the error after it. If
  Node was not found, put it on the PATH. If
  `.claude/hooks/run-pretooluse-guard.mjs` is missing, restore it from git.
  Otherwise rebuild.
- **The message says `timed out; blocking because onFailure is "block"`** — the
  guard ran past its 5 seconds. Let the agent try the call once more. If it times
  out again, rebuild, and look for what is loading the machine: a run normally
  takes about 0.1 s.
- **The message names `.agent/hooks/policy.json`** — correct that file. If the
  file is right, the built guard is older than it: rebuild.

The Read / `UserPromptSubmit` secrets-scan hooks (via
`.claude/hooks/_lib/log-hook-errors.sh`) hand what they are given to the
SonarQube CLI, `sonar analyze secrets`: the Read hook the file that a Read
names, the prompt hook the prompt's text. A secret found (exit code 51) refuses
the read or the prompt, and exit code 0, the CLI's "No secrets found", passes in
silence.

They are deliberately **best-effort / fail-open**: where `sonar` is missing or
its scan ends in an error, the read or the prompt goes on, so a missing optional
tool never stops a session, and the hook says so in one line that names the
cure. Where `jq` is missing, or cannot read the hook input, each hook scans what
it can still read, refuses a secret found there, and warns where that may not be
the whole. On a bash older than 5.2 both refuse, and name the cure. The person
sees the warning (`systemMessage`) and the agent reads it
(`additionalContext`); it carries no permission decision, so the harness's own
permission flow still applies
([hooks reference](https://code.claude.com/docs/en/hooks), read 2026-12-24).
`.claude/hooks/_lib/warn-not-scanned.sh` prints it:

- **`sonar` is not on PATH.** Said once a session, by whichever hook meets it
  first; an empty file in `.claude/logs/`, named from the session id, remembers
  it. Where the id is not plain letters, digits, `-` and `_`, or the file cannot
  be made, the warning comes each time. Install the
  [SonarQube CLI](https://docs.sonarsource.com/sonarqube-cli/quickstart-guide)
  or put it on PATH.
- **The scan ended with any other exit code.** Said each time, with the code.
  `sonar analyze secrets README.md`, run in the repository, shows a cause that
  lies in the scanner or its setup.
- **`jq` is missing, or could not read the hook input.** Said each time: by the
  Read hook where the path cannot be read without `jq`, as when it holds a quote,
  and by the prompt hook for every prompt, unless it refuses the prompt, or
  `sonar` is missing, or the scan ends in an error. Install `jq` or put it on PATH.

The Read hook runs on the `Read` tool alone, and the prompt hook on the prompt's
text; [secops](../directives/secops.md) says which tool to use for a file that
may hold credentials. A Read of a path that is not a file has nothing to scan, and is silent. This is
a broader fail-open posture than the dangerous-command/content guards above:
those fail open _only_ for the not-built case (loudly, as above) and fail
**closed** whenever a built guard misbehaves or times out.

The hooks' commands quote every `${CLAUDE_PROJECT_DIR}`, which the
portability check enforces for every hook and the status line; it also holds
each of those commands to the closed hook-command grammar in
`agent-tools/src/validators/portability/claude-hook-script-anchoring.ts`.

The Sonar documentation says the scan runs locally with no server connection
([Secrets detection](https://docs.sonarsource.com/sonarqube-cli/analysis/secrets-detection))
and that telemetry carries no file content, path or command argument
([Telemetry and privacy](https://docs.sonarsource.com/sonarqube-cli/administration/telemetry-and-privacy));
`sonar config telemetry --disabled` opts out of telemetry altogether.

## Quoted wrapper paths

Every entry that `.claude/settings.json` registers through
`.claude/hooks/_lib/log-hook-errors.sh` quotes both `${CLAUDE_PROJECT_DIR}`
paths, the wrapper's and the wrapped command's (ADR-167 §Reference instance).
Quoting is right under both ways the harness can run the text:

- **The shell expands the variable.** An unquoted path holding a space splits,
  and the shell exits 127 before the wrapper starts, so nothing is logged and
  the hook silently stops running.
- **The harness pastes the path into the command text before the shell
  runs.** Shell syntax in an unquoted path is a syntax error, exit 2, which
  blocks the call: the read on `PreToolUse:Read`, the prompt on
  `UserPromptSubmit`.

Recorded, not built for: under a harness paste, a `"`, `$` or backtick in the
project path breaks even the quoted form. Most such paths exit 127 and fail
open silently. A few shapes, such as a lone `$(`, exit 2 and block every read
and prompt. A `$(...)` or a backtick pair in a directory name runs as code,
as it would unquoted.

`agent-tools/smoke-tests/hook-wrapper-quoting.smoke.ts` runs the Read and
`UserPromptSubmit` secrets-scan entries in a throwaway project whose name holds
a space, with a stub `sonar` on `PATH` that reports either a clean scan or a
secret. It fails unless each entry exits 0 through the wrapper, with the
script's decision (none, the deny, or the block) on stdout and no failure
logged. `.agent/reference/shell-and-tooling-gotchas.md` records one observed
`sonar auth login` run, on the CLI's login and integrate path, that rewrote
those two lines in place and dropped the wrapper; the smoke fails on such a
rewrite.
`agent-tools/smoke-tests/secret-scan-not-run.smoke.ts` runs the same two entries
with a stub `sonar` that fails, with none on `PATH`, and with a stub `jq` that
fails, and holds each warning word for word.

## PreCompact observer

The `PreCompact` entry in `.claude/settings.json` registers an observer, not a
guard. It is one of layer 2's registrations without a policy key: it has no key
in `policy.json`, activates no canonical policy, and observes and never
decides. It records the harness's compaction contract (what Claude Code sends a
`PreCompact` hook), so that a later
`PreCompact` gate is built on observed facts rather than on the documentation.

- **Runtime.** The built entry
  `agent-tools/dist/src/bin/claude-pre-compact-observe-hook.js` (source in
  `agent-tools/src/bin/` and `agent-tools/src/claude/pre-compact-observe/`)
  appends one JSON line per compaction to
  `.claude/logs/pre-compact-observe/observations.jsonl`. The line carries the
  raw payload, so the log is owner-only: the observer creates its directory
  at 0o700 and holds the file at 0o600, retightening it on every append.
- **It prints nothing on standard output.** Claude Code takes what a
  `PreCompact` hook prints there, on exit 0, as instructions for the
  compaction summary
  (<https://code.claude.com/docs/en/hooks#precompact-output>, read
  2026-12-23), and an observer adds nothing to them.
- **It never blocks.** It exits 0 or 1 and never 2, the one code on which the
  harness blocks a compaction. A failed append or a
  thrown Error writes a payload-free block, with the failed step and its code,
  to `.claude/logs/hook-errors.log` (ADR-167 §Limitations 6), and exits 0. A
  failure the observer cannot log there (no absolute `CLAUDE_PROJECT_DIR`, a
  platform with no uid, or a failed append to that log) goes to standard error
  in one line with exit 1, so the wrapper makes its own plain append and passes
  the line on. Throws are narrowed through `failureAsError` (owner ruling,
  2026-07-20). A non-Error narrowed at an inner boundary (the stdin read, the
  append's file-system edge) reaches the entry as a TypeError and is logged. One that reaches the entry's catch un-narrowed crashes the hook
  with exit 1, which the wrapper logs. No path exits 2.
- **Missing `dist`.** When the entry is not built, `node` exits 1, the
  `log-hook-errors.sh` wrapper logs it, and the compaction continues.
- **Quoted paths.** The command quotes both `${CLAUDE_PROJECT_DIR}` paths, as
  every wrapper entry does; [Quoted wrapper paths](#quoted-wrapper-paths)
  gives the reasons and the residual caveat. Here, an exit 2 would block the
  compaction.
- **Proof.** `agent-tools/smoke-tests/pre-compact-observe.smoke.ts` runs the
  registered command through `/bin/sh -c`, as the harness does, against a
  throwaway project whose name holds a space, under plain Node. The parse of
  the payload is feature behaviour, proven in
  `agent-tools/src/claude/pre-compact-observe/payload.unit.test.ts`.
- **Retirement.** It retires when a `PreCompact` gate replaces it.

## Goal alignment check

The Lead Coordinator is brought a goal alignment check from time to time, with nobody having to remember
it. The hook belongs to that one role, so it is registered in the frontmatter of the Lead's agent
definition, and not in `.claude/settings.json`. It is an observer: it has no key in `policy.json`, and decides nothing.

- **Runtime.** The built entry `agent-tools/dist/src/bin/claude-alignment-check-hook.js` (source in
  `agent-tools/src/bin/` and `agent-tools/src/claude/alignment-check/`) runs in the background
  (`asyncRewake: true`). Its exit code 2 shows the session a report, or one line that says why there
  is none, and wakes the session. It ends in silence in an agent that the session started, while a
  check runs, and within the minimum wait.
- **Whose session gets it.** Every session of the role has the hook, also one that a former Lead left open.
  The Lead's is the one that the newest claim with the role `lead-coordinator` names, however old that claim
  is, in `.agent/state/collaboration/active-claims.json` of the checkout that the session runs in. Any other
  session leaves a check to the Lead's until it is 20 minutes late, so a claim whose session is gone delays a
  report and never stops it. Where no such claim or no state can be read, the first session that asks makes
  the check. The watch does not look at the claim: it tells whoever started it.
- **When an agent runs.** After the minimum wait, where anything moved since the last check: a branch was
  pushed, a pull request changed, or a worktree has another commit at its head or an edit in no commit.
  An agent that the goal gate let start counts too. A worktree that was added counts too, and one that is gone does not. One that cannot be read counts once, and again only
  when that changes or it has another commit at its head; the message with the report names it and says so.
  While nothing moves, no agent runs. A pull request that was merged or closed before the last check does not
  count, whatever changed on it since, such as its branch being deleted, a label or a comment. After a check
  that failed, the first event after ten minutes tries again.
- **What stands still.** At each due look the program also counts local branches with a commit that no branch
  on GitHub holds, pushed branches with no open pull request, linked worktrees with no commit or edit for two
  minimum waits, and open pull requests. Every message carries the count, and `standing.md` beside the settings
  holds every name. Where nothing moved, it speaks only if a kind over the limit holds a name not yet told, or
  something newly could not be counted. The limit is one of each kind for each Coordinator: the optional setting
  `coordinators`, 1 without it. `pnpm agent-tools alignment-check count` counts at once.
- **While the Lead is idle,** no event of its session starts the hook. For that time the Lead starts the
  watch in the background, in the same checkout:

  ```bash
  pnpm agent-tools alignment-check watch
  ```

  It asks every ten minutes, or as often as a shorter minimum wait says, for the same check as the hook,
  with the same state and lock. It prints the report, or the line that says why there is none, and ends,
  which wakes the Lead. After two looks in a row that found nothing, each a minimum wait after the last, it
  prints one line and the count, and ends. One watch runs in a checkout: a second one says so and ends with 1.

- **The settings.** Everything about the project stands in one file that git ignores,
  `.claude/logs/alignment-check/settings.json` in the checkout that the session runs in:

  ```json
  {
    "records": "<the whole path of the clone that holds the project's records>",
    "repositories": "<the path in it of the list of the project's repositories>",
    "goals": "<the path in it of the folder of dated goals files>",
    "leaveOut": ["<owner/name>"],
    "minimumWaitMinutes": 60
  }
  ```

  Every entry here is needed, and `leaveOut` may be empty. Two are optional: `coordinators`, a whole number of 1 or
  more, and `elsewhere`, a list of the work that the owner directs in another session. Each of its entries names one
  whole branch, never `main` and never a pattern:
  `{"repository": "<owner/name>", "branch": "<branch>", "whose": "<who works on it>", "words": "<the owner's words>", "at": "<their UTC time>"}`.
  That branch, its pull request and its worktree are left out of the pieces, and every report names the entry. Where the file is missing or wrong, the check looks at nothing, and says so once in a wait, with how to write it. To try again at once after a mend, remove
  `state.json` beside it. Write nothing that the file holds into a tracked file.

- **Where it looks.** At the repositories that the list lets the project write to, and that are cloned here,
  without those that `leaveOut` names. The list must hold the clone of the records too, since that tells
  where the project's folder is. The goals in force are the newest dated file of the goals folder on
  `origin/main`.
- **What the program does.** It fetches each repository, and lists the pushed branches, the pull
  requests that changed, without those that had ended before the last check, and every worktree that git
  knows, the clone's own folder included. Of a worktree it
  measures the commit at its head, the changes that `git status` lists, which leaves out what git ignores,
  and the newest time among the changed files. The agent gets this as data, so it needs no network.
- **What the agent may do.** It reads commits, files, and the `git status` and `git diff` of the worktrees
  that moved, and nothing else, also where a text that it reads tells it to act. It loads no settings but its
  own, each command that is not listed is refused, and the sandbox stops the network and every write in the
  project's folders. It gets only the variables that are listed. All of it is fixed in `agent-command.ts`; the model is the one that the role's template names.
- **What was tried of these limits.** On 30 December 2026, between 11:24 and 11:26 UTC, with Claude Code
  2.1.358 on macOS and the arguments that `agent-command.ts` gives, in a throwaway repository:
  - a write into the project, by a command, a redirect, an option of git or a commit: refused each time;
  - a network call, by `curl` and by `git fetch`: refused;
  - `git show` of an env file, and Read of one: refused;
  - programs that the repository's own configuration names for its diffs: harmless. The sandbox kept them
    from the project, the home folder, the network and the env file, all of which they reached when they
    were run by hand outside it.

  No test repeats this: try it again when the arguments change.

- **How it is registered.** Under `adds` of the variant `lead-coordinator`, in
  `.agent/sub-agents/templates/coordinator.md`: the same entry under `Stop` and under `PostToolUse`, with
  `asyncRewake: true` and a `timeout` of 960 seconds. `pnpm portability:fix` renders it into
  `.claude/agents/lead-coordinator.md`. So it runs only in a session started with
  `claude --agent lead-coordinator`. The program ends each check within 900 seconds, so a slow one ends with a line of its own before the
  harness stops it. Claude Code runs these hooks only in a folder whose trust dialog was accepted.
- **What is kept.** The last twenty reports, in `.claude/logs/alignment-check/reports/`, which git
  ignores. The wrapper logs that the hook ended with 2, and not the report, which goes out on stdout.
- **When no report comes,** look in this order: whether the Lead was idle with no watch running; whether
  the newest `lead-coordinator` claim names the Lead's session; `dueAt` in
  `.claude/logs/alignment-check/state.json`, since a quiet look says nothing; the reports beside it; the
  last entries of `.claude/logs/hook-errors.log`, where exit code 1 is a missing build or a fault before the
  check began; and `/hooks` in the Lead's session, which lists the hook if it is registered.
- **Proof.** `agent-tools/smoke-tests/alignment-check.smoke.ts` runs both built entries with stand-ins for
  the commands that they start.

## Goal gate and drift lock

A Lead Coordinator works towards one goal, by a plan that was written first. The gate holds each start of an
agent to that, at the moment of the start, and the lock stops new work while a report of drift has no answer.

- **Runtime.** `PreToolUse` on `Agent|Workflow` in `.claude/settings.json`, through
  `run-pretooluse-guard.mjs`: the built entry `agent-tools/dist/src/bin/claude-goal-gate-hook.js` (source in
  `agent-tools/src/claude/goal-gate/`). It has no key in `policy.json`. If it crashes, the start is refused; if it is
  not built, the start passes with a warning.
- **Whom it binds.** The session that the goal in hand names, the one that the newest `lead-coordinator` claim
  names, and every agent inside them. Any other session passes, and is not logged.
- **The goal in hand** is `goal-in-hand.json`, set from the primary checkout by
  `pnpm agent-tools alignment-check goal set`, and shown by `goal show`. Without one, the gate starts only the
  agents that need no line, and a `planner`.
- **What a start needs.** Its prompt holds a line `Work plan: <file name>`: a work plan that the delivery plan in
  hand names, and that names it. `cricket-*`, `goal-alignment-reporter`, `claude-code-guide` and `web-fetch` need no
  line. A `planner` needs `Goal: <n>` instead, and starts with no goal in hand too, so that the plan can be written.
- **The drift lock.** Each piece that a report marks `none`, `cannot be told` or as another goal's stands in
  `open-drift.json` with a number. While one stands there, only the agents that need no line start.
  `pnpm agent-tools alignment-check answer --piece <n>` takes it out, with `--stopped`, `--wrong` or `--asked`. There
  is no answer that the work was ordered: such a piece is asked, and goes on once it is in the plan. A piece that
  moves again after its answer opens again.
- **What the Lead is told.** At each start and after each compaction, `agent-tools/src/claude/goal-words.ts`
  gives the goal in hand, its plan, and the drift with no answer.
- **What is kept.** Each start, passed or refused, in `starts.jsonl`, cut to the newest 500 once past 600. The check reads it. All these
  files stand in `.claude/logs/alignment-check/`, which git ignores.
- **What it does not see:** work that the Lead does by hand, new work sent to an agent that already runs, and a
  start that names a plan which it does not carry out. The next check looks for the last, by what the start says.

## Subagent limits

A Coordinator, the Lead included, is told when one of its subagents has passed the limit of its type, with
nobody having to remember it: 15 minutes or 15 turns by default, 30 minutes or 25 turns for `implementer`
and `builder`, and 50 minutes or 50 turns for `coordinator`. The type stands in the file
`agent-<id>.meta.json` beside the agent's transcript; one that is not known has the default. The case that
matters most is an agent that hangs: it waits for something that never comes, and nothing in the session
moves. The hook is an observer: it has no key in `policy.json`, and stops no tool and no agent.

- **Runtime.** The built entry `agent-tools/dist/src/bin/claude-subagent-limits-hook.js` (source in
  `agent-tools/src/bin/` and `agent-tools/src/claude/subagent-limits/`) runs in the background
  (`asyncRewake: true`). Its exit code 2 shows its message to the main session and wakes it, also when it
  is idle.
- **Which events start it.** `PostToolUse`, by two entries:
  - After every tool call it looks at once, but not within two minutes of the last look. The tool calls
    of the subagents count too: Claude Code runs the main session's hooks for them, with the main
    session's transcript in the payload. So agents that work are seen while the Coordinator is idle.
  - After a call of `Agent` or `SendMessage`, which start an agent or start one again, it waits until that
    agent would be over, and then looks: after 16, 31 or 51 minutes and 15 seconds, by its type. An agent
    that hangs makes no event, so this finds it. The type is in the call of `Agent`; for `SendMessage` it is
    found by the agent's id, or by the name that it was started with. A message to `main`, to another
    session or to anybody else who is no subagent of the session starts no wait. Each start of an agent
    keeps one small waiting process on the computer until its limit, also where the agent ends sooner. Where the type of a
    subagent stays unknown, as where one name was given to agents of several types, the hook looks after
    each of the three times, and ends at the first look that has something to tell. Claude Code stops it
    at its `timeout` of 3180 seconds, whatever happens.
- **What it tells.** For each agent over a limit: its id and its job, its type and limit, its minutes and
  turns, how long it has been silent, and the call that it is in or what it last started; then what to do.
  Each run of an agent is told of once, and again at the first look after each further whole limit of
  minutes of its type, since a message can be lost. One that was started again counts from the message that
  started it, and is told of anew. The agents of a workflow are left out.
- **An agent that a subagent started** is measured too. Its line names that subagent, which is the one to
  act; the reader acts where it has ended or does not.
- **What counts as an end.** The agent's report was taken; or the host said that it finished, failed or was
  killed; or a call of `TaskStop` was answered with success, by whoever made it. The last is the only sign
  where the agent had ended its turn and only waited. `finished` and `stoppedByUser` in the file beside the
  transcript count for nothing: the first stands also on agents that wait for their own background work, and
  the second has no time.
- **The settings.** The limits of each type and the waits stand in
  `agent-tools/src/claude/subagent-limits/settings.ts`. Whoever makes the longest limit of minutes longer
  makes the `timeout` of the second entry longer too.
- **How it is registered.** Under `claude` of the variant `coordinator`, in
  `.agent/sub-agents/templates/coordinator.md`; `lead-coordinator` extends it and has it too.
  `pnpm portability:fix` renders both. So it runs only in a session started with `claude --agent
coordinator` or `claude --agent lead-coordinator`, and only in a folder whose trust dialog was accepted.
- **What it does not see.** An agent that hangs after it was woken by its own background work, since no call
  starts that run: it is told of at the next look, whatever event brings it. A wait ends with the session.
  An agent that the person stopped in the interface while it only waited, for which the host may leave no
  notice: it is told of, and again after each further limit, though it has ended, until `TaskStop` is
  called on it with success. Calling it is the way to end that. The hooks of the main session see the
  agents that a Coordinator starts which itself runs as a subagent.
- **A Coordinator as a subagent.** By Claude Code's documentation
  (<https://code.claude.com/docs/en/sub-agents>, "Hooks in subagent frontmatter"), the hooks of a definition
  also run while an agent of that definition runs as a subagent. That was not tried here. Both sets of hooks
  then share the one state file of the session, so what one has told, the other does not tell as well.
- **What is kept.** One small file for each session in `.claude/logs/subagent-limits/`, which git ignores: when
  it last looked, which runs of which agents it has told of and when, and why the last look failed. The wrapper logs in
  `.claude/logs/hook-errors.log` that the hook ended with 2, which is an alert and no fault.
- **What a look costs.** It reads every transcript of the session line by line, and keeps only what it
  measures. On 30 December 2026 a look at the largest session on one computer, of 2.3 GB, took 4 to 7 seconds
  and 260 MB of memory at the peak.
- **When it fails.** Where a transcript cannot be read, or an agent's has 20 lines or more and not one in
  a known form, it says so once and names the file; until that is mended it tells of no agent. Where the build is
  missing or the payload has another form, it ends with 1, and `.claude/logs/hook-errors.log` has the
  reason; `pnpm agent-tools:build` cures a missing build.
- **Proof.** `agent-tools/smoke-tests/subagent-limits.smoke.ts` runs the built entry over real files. The
  harness was tried once, on 30 December 2026 between 14:35 and 14:38 UTC, with Claude Code 2.1.358 on
  macOS: a session in stream mode with these two entries and, for the trial alone, one limit for all types,
  of 0 minutes and 3 turns. While the main session was idle, a tool call of a working agent woke it with
  that agent's alert, and the one wait woke it with the alert of an agent that had ended its turn to wait
  for a background command. Each was told of once. No test repeats the trial. It was made before each type
  had its own limit, and before an agent could be told of again. Not tried in the harness: the full waits of 16, 31 and 51 minutes, the look at each
  limit in turn, and a Coordinator as a subagent.

## Platform Support

| Platform | Upstream hook surface | Repo activation |
| --- | --- | --- |
| Claude Code | Native lifecycle hooks | Soft `SessionStart` identity context, with a short text after a compaction that sends a session back to its role's definition, `PreToolUse` command/content guards and a never-blocking `PreCompact` observer in tracked `.claude/settings.json` |
| Codex CLI | Stable lifecycle hooks | Soft `SessionStart` identity context in tracked `.codex/config.toml` |
| GitHub Copilot CLI | Not reassessed in this Codex research pass as of 2026-07-25 | No Copilot-native activation; INHERITS the Claude `PreToolUse` activation and is enforced through the dispatcher's `copilot-compat-string` route (live observation recorded in `policy.json`) |

See `.agent/memory/executive/cross-platform-agent-surface-matrix.md` for the
full local support status. The version-pinned catalogue records the official
evidence and explicit evidence ceiling behind the Codex row.

GitHub Copilot has
no Copilot-native activation wired, but Copilot CLI inherits the Claude
`PreToolUse` activation and is enforced through the dispatcher's
`copilot-compat-string` route; the live observation and current pin are recorded
in `policy.json`.

The Codex CLI observation pinned in `policy.json` documents stable session,
subagent, tool/approval, compaction, prompt, and stop lifecycle families. The
version-pinned event list and evidence boundary live in the Codex CLI documentation.
Availability upstream is not activation here. In particular, hosted tools such
as Web Search are outside the general local-function hook path.

Additional Claude overrides can stay in `.claude/settings.local.json`, which
is gitignored and additive. Codex user hooks remain under the user's Codex
configuration and are not part of this repo baseline.

## Policy File

`policy.json` is the canonical hook policy. Platform-specific activation
translates this policy into native config. The policy file is the source
of truth; native config files and repo-local scripts are derived from it.

Its `platform_support` block is descriptive, per-platform activation state
with a closed `status` vocabulary: `supported` (canonical policy natively
enforced), `inherited` (enforced through another platform's activation),
`identity-only` (soft identity/context hook only), and `not-activated` (no
project activation wired). The runtime reads only `hooks.*`; the portability
validator and existing health probe read only
`platform_support.claude_code.status`; `validate-claim-freshness` reads every
row's freshness fields as described below.

Every `platform_support` row also implements ADR-223's freshness contract:

- `grounded_at` is the row's own first-hand evidence date; it is never the date
  the metadata was added.
- `review_by` is after `grounded_at` and no more than this registered surface's
  30-day fast-referent, high-reliance ceiling.
- `pin` is a closed declaration. `{ "kind": "pinned", "version": "x.y.z" }`
  creates a named monitoring obligation using the same bare semantic-version
  shape that the landing-2 collector extracts.
  `{ "kind": "not-tracked", "reason": "..." }` records why no version is
  tracked. A not-tracked row is still date-bounded and reviewable; it is not a
  permanent exemption. Legacy `pinned_to`, nulls, mixed arms, and extra keys
  are invalid.

`validate-claim-freshness` enforces that structural contract deterministically
inside `repo-validators:check`. In MCP-476 landing 1 (PR #745), its successful
output is a report-only inventory of pinned obligations and not-tracked rows;
it does not enforce expiry or pin drift. The concrete MCP-476 landing 2 on
`<owner>/mcp-476-claim-freshness-session-instrument` adds the sole
SessionStart and health-probe consumers for those clock- and
environment-bearing decisions. Until that successor lands, the estate must not
claim that invisible freshness decay is prevented. Current pin values and
not-tracked reasons are canonical only in `policy.json`. Known residual
version-stamped evidence remains in `.codex/README.md`,
`agent-tools/docs/agent-identity.md`, the cross-platform surface matrix, and
`policy.json` row notes. Those passages are dated or consumer-local evidence,
not alternative current-pin authorities. Landing 2 adds a mirror census that
allows historical observations but rejects an unqualified current-pin mirror
when it disagrees with `platform_support.*.pin` or fails to point there.

## Porting to Native Activation

When wiring hooks for a platform:

1. Read `policy.json` for the canonical policy
2. Create thin native activation in the platform config directory
3. Normalise the vendor payload in a thin adapter; require exactly one
   supported schema match and fail closed for zero or multiple matches
4. Reuse the workspace-owned runtime rather than duplicating policy
5. Evaluate each successfully dispatched write exactly once; do not add a
   pass-through route or a second policy implementation
6. Test real allow, block, malformed-input, missing-build, and trust paths
7. Update the surface matrix to record the supported state
8. Add drift checks to the portability validation script
