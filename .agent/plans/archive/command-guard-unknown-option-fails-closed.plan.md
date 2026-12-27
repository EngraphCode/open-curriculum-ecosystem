---
id: command-guard-unknown-option-fails-closed
node_type: delivery
name: 'The command guard fails closed on an option its tables do not know'
overview: >-
  Make the command guard refuse a guarded git invocation that sits behind an option its tables
  do not hold, by reading the invocation both ways and refusing when either reading matches.
status: archived
ratified_by: null
ratified_date: null
ratified_where: null
serves: agent-platform-citizenship
impact_areas:
  - practice-and-estate
tickets: []
depends_on:
  - plan: command-guards-and-merge-review-reading
    kind: beneficial
last_updated: 2026-12-23
---

# The command guard fails closed on an option its tables do not know

## Disposition (archived 2026-12-23)

Completed: every acceptance criterion is proven on the default branch. Criteria 1 to 3 landed
with commits `74c21504b` and `1f106c990`, and criterion 4 with `f86fdbe84`, which describes the
guard in the rule's section "A hand-built command grammar must fail closed".

## Goal

A git invocation the command guard is meant to refuse is refused whatever option stands before
its subcommand, including an option the guard's tables have never listed.

## User groups and value

- **The owner** keeps each protection the guard gives when git gains a global option, or a seat
  writes one the tables lack, without waiting for someone to notice the gap.
- **Seats** are told by the refusal that it may cover a git command the guard does not read, so
  a refusal naming another operation does not mislead them.

## Mechanism

`readGitGlobalOptions` in `agent-tools/src/hook-policy/git-global-reading.ts` steps past an
option in `GIT_GLOBAL_OPTIONS_WITH_ARGUMENT` or `GIT_GLOBAL_OPTIONS_WITHOUT_ARGUMENT`
(`agent-tools/src/shell/git-global-options.ts`) as git does. It reads an option in neither both
with and without the next word as its value, and the guard refuses the invocation when either
reading matches. This is the cure the rule
[`hook-policy-substring-discipline`](https://github.com/EngraphCode/open-curriculum-ecosystem/blob/6a160f6f9bd9d8961ae4b3f5b261b3ba9ca95a0c/.agent/rules/hook-policy-substring-discipline.md) states.
An invocation whose `-c` or `--config-env` sets an `alias.`, `include.` or `includeIf.` key is
refused whatever it names, because an alias can rename a guarded subcommand.

The matcher tries each word whose basename is `git` as the invocation, so git behind a wrapper's
option is found without a table of the wrapper's options.

## Acceptance criteria

1. A guarded invocation behind an unknown git global option is refused in both forms: the
   option taking no value, and the option taking the next word as its value. Proof: `repo-safe`,
   unit tests in the hook-policy suite, written first and seen to fail. **Met**:
   `argument-matcher.unit.test.ts`, "a git global option the tables do not know", whose cases for
   an option taking the next word fail on the matcher as it was before the change.
2. Every invocation allowed before this change that carries only options the tables hold is still
   allowed, except the two shapes refused on purpose: one that sets an alias or a configuration
   include on the command line, and one past a bound on what the guard reads. Proof: `repo-safe`,
   the existing hook-policy tests unchanged and passing, and the canonical-policy integration
   test. **Met**.
3. The six misses recorded on 2026-09-27 are each refused, or each is recorded as cured by an
   earlier change with the test that shows it. Proof: `repo-safe`, one test per miss. **Met**: the
   misses were probed against the Codex seat-rollout reader and are listed below. Commit
   `aa9ed4617` cured that reader the same day, with one row for each in
   `agent-tools/src/codex-exec/command-records/flag-command.unit.test.ts`. The Bash guard's own
   suite holds one case for each as well.
   - `git --config-env a=b push`
   - `git --attr-source HEAD push`
   - `git --shallow-file f push`
   - `env -P /usr/bin git push`
   - `sudo -D /tmp git push`
   - `/usr/bin/time -o out git push`
4. The rule's section "A hand-built command grammar must fail closed" describes the guard as
   it then is. Proof: `repo-safe`, the diff. **Met**.

## Out of scope

- Which operations the guard refuses.
- The guard matching a blocked command's words inside quoted text or a heredoc.
