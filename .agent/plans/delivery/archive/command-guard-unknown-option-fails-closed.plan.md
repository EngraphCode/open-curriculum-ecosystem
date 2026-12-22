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
last_updated: 2026-12-22
---

# The command guard fails closed on an option its tables do not know

## Disposition (archived 2026-12-22)

Completed by the pull request on branch `fix/command-guard-unknown-option`.
`readGitGlobalOptions` in `agent-tools/src/hook-policy/git-global-reading.ts` reads a git global
option the tables do not know both with and without the next word as its value, and the guard
refuses when either reading matches; `git-global-options.ts` lists the options that take no
value; an invocation whose `-c` or `--config-env` sets an `alias.`, `include.` or `includeIf.`
key is refused. Criteria 1 and 2 are proven by the hook-policy unit tests that change adds and
by the existing tests passing. Criterion 3 was not checked against the record of the six misses
of 2026-09-27 in that change. Criterion 4, truing the rule `hook-policy-substring-discipline`,
was left to a later edit of the rule, whose sentence the pull request's description carries.
Not read by the guard: configuration set by environment variable, and aliases defined in a
configuration file.

## Goal

A git invocation the command guard is meant to refuse is refused whatever option stands before
its subcommand, including an option the guard's tables have never listed.

## User groups and value

- **The owner** keeps each protection the guard gives when git gains a global option, or a seat
  writes one the tables lack, without waiting for someone to notice the gap.
- **Seats** can rely on the guard's refusal as a statement about the command, and are told by
  the refusal which reading matched.

## Mechanism

`skipGitGlobalOptions` in `agent-tools/src/hook-policy/argument-matcher.ts` steps past an
option it does not know by one word and takes the next word as the subcommand. An unknown option
that takes a value therefore hides the real subcommand behind that value, and the guarded
invocation passes. The rule
[`hook-policy-substring-discipline`](../../rules/hook-policy-substring-discipline.md) states the
cure: an option the tables do not know is treated as possibly taking the next word as its value,
both readings are evaluated, and the invocation is refused when either matches. The same reading
applies where git sits behind a wrapper's option.

## Acceptance criteria

1. A guarded invocation behind an unknown git global option is refused in both forms: the
   option taking no value, and the option taking the next word as its value. Proof: `repo-safe`,
   unit tests in the hook-policy suite, written first and seen to fail.
2. Every invocation allowed today that carries only options the tables hold is still allowed.
   Proof: `repo-safe`, the existing hook-policy tests unchanged and passing, and the
   canonical-policy integration test.
3. The six misses recorded on 2026-09-27 are each refused, or each is recorded as cured by an
   earlier change with the test that shows it. Proof: `repo-safe`, one test per miss.
4. The rule's section "A hand-built command grammar must fail closed" describes the guard as
   it then is. Proof: `repo-safe`, the diff.

## Todos

1. Read the argv tables and `skipGitGlobalOptions`; find the record of the six misses of
   2026-09-27 and list them in this node.
2. Write the failing tests; make the reader return both readings for an unknown option; run the
   guard over the recorded misses.
3. True the rule's section.

One pull request, with the repository's default budget of two review rounds.

## Out of scope

- Which operations the guard refuses.
- The guard matching a blocked command's words inside quoted text or a heredoc.
