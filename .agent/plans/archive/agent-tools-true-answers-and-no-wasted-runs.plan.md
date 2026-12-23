---
id: agent-tools-true-answers-and-no-wasted-runs
node_type: delivery
name: 'Agent tools, first piece: five fixes and six removals'
overview: 'Five small fixes that end untrue answers and buried errors in the most-used agent tools, and the removal of six commands that agents do not use.'
status: archived
ratified_by: 'Jim Cresswell'
ratified_date: 2026-12-23
ratified_where: >-
  Owner question card answered 2026-12-23T12:44:02Z in the session of Drake guards Shimmer (13b069),
  answers verbatim "Yes, all five" to starting the five fixes, and "Yes, delete all six" to removing the six
  commands; recorded in the body of the pull request that carries this stamp.
serves: agent-tools-that-cost-no-wrong-turns
impact_areas:
  - practice-and-estate
tickets: []
depends_on: []
last_updated: 2026-12-23
---

# Agent tools, first piece: five fixes and six removals

## Disposition (archived 2026-12-23)

Completed: the five fixes and the six removals are done, one pull request for each slice. In the order of the
slices they are 535, 559, 551, the pull request that archives this plan, 556 and 547. Each acceptance criterion
below names the proof that stands. The proof of criterion 4 is in three tests, and not in the one that was first
planned.

## Goal

Asking a tool for help is safe and short, a merge waits for an answer that is on its way, a review names the
commit that was read, and a tool's own exit code reaches its caller. Six commands that agents do not use are
gone.

Each slice is one pull request, leaves `main` working and is useful alone. The work can stop after any of
them. The owner set a limit on what each fix may cost. The seat that directs the work holds the limit, and a
fix that reaches it stops and goes back to him.

**What the owner's answers cover.** He was asked to start the five fixes, each described in a line, and to
delete the six commands. The details below are the Coordinator's.

## User groups and value

- **Agents that push and merge** get the tool's own exit code, and no merge fails because it asked too early.
- **Agents that review** put their review on the commit they read.
- **Agents that look up `merge-bot`** read a short list, and not the help of every command.
- **Agents that run several worktrees** cannot lose one by asking for help.

## Mechanism

Each fault was read in the code on `main` at `4802d3898`, and the counts are of agents' own runs on one host
over 28 days to 23 December 2026. Read the code again before each slice. The weight of the evidence is given,
because some rests on one note, and no cost in time was measured.

### 1. Asking the clean-up for help is safe, and removal is asked for

- **Fault.** `parseCliArgs` in `claude-agent-ops-cli.ts` read help only as the first word, so
  `claude-agent-ops cleanup --help` ran the clean-up. `printCleanup` in `claude-agent-ops.ts` then removed by
  force every `agent-*` worktree that showed no uncommitted change. **This slice is on `main`. A
  checkout older than pull request 535 still has the old command: do not run it there, with `--help` or
  without.**
- **Evidence.** Read in the code. No loss is recorded, and no run was counted.
- **Change.** `--help` or `-h` in any place prints help and does nothing else. `cleanup` lists what it would
  remove, and removes only with `--remove`. The owner was asked only that the clean-up no longer deletes when
  asked for help. The listing and `--remove` are the Coordinator's choice, told to him after his answer. The
  command stays, because three plans in the backlog rest on it:
  `unified-versioned-ingestion`, `agent-spawn-flow-tool` and `cost-of-collaboration`.
- **Files.** `claude-agent-ops.ts`, `claude-agent-ops-cli.ts`, `agent-tools/README.md`,
  `agent-tools/tests/claude-agent-ops-cleanup.integration.test.ts`,
  `agent-tools/tests/claude-agent-ops-dispatch.integration.test.ts`, and the line of `unified-versioned-ingestion.plan.md` that gives
  the command.

### 2. The general help of `merge-bot` is a short list

- **Fault.** `merge-bot --help` printed the help of every command, 285 lines. An unknown action printed its
  error first and then all of that after it (`runMergeBotCli` in `merge-bot/cli.ts`).
- **Evidence.** 293 requests. Of 244 looked at again, the next `merge-bot` command within ten calls was `push`
  in 100, `pull-request open` in 29 and `mint-token` in 28.
- **Change.** The general help gives one line for each action and verb, and how to ask for its own help. The
  full texts stay where they are. `mint-token --help`, which was refused, is answered. An unknown action prints
  the list and then the error, last.
- **Files.** `merge-bot/cli.ts`, `merge-bot/mint-token-cli.ts`, the new `merge-bot/general-usage.ts`, the list
  of verbs in `merge-bot/pull-request-request.ts`, and their tests; `docs/engineering/merge-bot.md` and
  `.agent/reference/merge-bot.md` where they describe the help.

### 3. A merge waits at its first look, as it does later

- **Fault.** `retryLabel`, then in `merge-bot/merge-cli.ts`, waited for a reading that was not ready only after
  the first poll. A merge failed at once while the hosting service was still working out whether the branch could
  merge (`readMergeabilityComputedView` in `pr-watch/state-gh.ts`).
- **Evidence.** One field note and one entry of the friction register. `merge-bot merge` was run 390 times,
  and 21 of those calls failed; how many for this reason is not known.
- **Change.** "Not worked out yet" becomes a kind of its own, which the first poll waits for within the limit
  that exists. Any other first failure still stops at once.
- **Files.** `pr-watch/state-gh.ts`, `merge-bot/merge.ts`, `merge-bot/merge-cli.ts`,
  `merge-bot/merge-usage.ts`, the new `merge-bot/merge-reading.ts` and `merge-bot/merge-retry.ts`, and their
  tests.

### 4. A local review carries the commit that was read

- **Fault.** `merge-bot pull-request local-review` stamped the review with the checkout's newest commit
  (`localReviewPrepared` in `merge-bot/pull-request-local-review.ts`). A mend committed after the reading was
  recorded as reviewed.
- **Evidence.** Two field notes, one of which records a merge that rested on it. 36 runs.
- **Change.** `--commit <full id>` is required and is the commit in the comment. A commit that is not in the
  pull request is refused. A review of an earlier commit is posted as that, and counts for the newest one only
  where the existing rule binds it, exactly or by content (`boundLocalReviews` in
  `pr-watch/local-review-legs.ts`).
- **Files.** `pull-request-local-review.ts`, the new `pull-request-commits.ts`, `pull-request-request.ts`,
  `pull-request-args.ts`, `pull-request-flags.ts`, `pull-request-report.ts`, `pull-request-usage.ts`,
  `pull-request-cli.ts`, `cli.ts` and their tests; `docs/engineering/merge-bot.md` and `.agent/reference/merge-bot.md`;
  the two references of the
  `pr-lifecycle` skill that name the command, with their generated copies.

### 5. A tool's exit code and last words reach the caller

- **Fault.** The root scripts started their tools with `pnpm --filter`, which turns every failure into 1 and
  prints its own error after the tool's. `merge-bot` gave 2 for a wrong call and 3 for a refusal, and neither
  reached the caller. The same form also passes in silence: when the workspace's name is mistyped, it runs
  nothing and exits 0.
- **Evidence.** Tried: an unknown action of `merge-bot` gave exit 1 through the root script and exit 2 when
  started in the workspace. A `--filter` with a mistyped workspace name gives exit 0 and "No projects matched the
  filters". Three entries of the friction register (F-71, F-86, F-312).
- **Change.** The 30 root scripts that this repository owns alone use `pnpm -C agent-tools run`. Among them are
  `agent-tools`, which starts `merge-bot`, and those of `collaboration-state` and `check-commit-message`. That
  form keeps the code, and fails if the folder or the script does not exist. Command names stay. After the
  tool's own last words pnpm still adds up to two closing lines that repeat the code: one for each pnpm in the
  chain that is not run with `--silent`.
- **Left as they are.** 13 more scripts keep the old form and its fault, and the family manifest
  `.agent/family/typescript/practice-operations.json` fixes their text. They change only with the family.
- **Files.** Root `package.json`, `agent-tools/src/validators/cited-scripts/` and its tests, which read the old
  form, and any other reader of that form that the search finds.

### 6. Six commands are removed

- **Which.** `status`, `worktrees`, `log`, `diff` and `commit-ready` of `claude-agent-ops`, and
  `collaboration-state comms migrate`.
- **Evidence.** None was run in the count. A search of the whole repository by their words found no hook, CI
  step, gate, skill or manifest that needs them, and no step of a plan calls them. One backlog plan,
  `unified-versioned-ingestion`, named the five in a row of finished work, and `diff` and `commit-ready` in a
  note on its process, until this slice. An older plan,
  `start-right-team-singleton-lane-remediation`, already asked for `comms migrate` to go. The owner decided
  knowing that use on his other computers could not be seen.
- **Change.** Each command goes with its handler, its help, its tests and any code that only it uses.
  `claude-agent-ops` keeps `health`, `preflight` and `cleanup`. With no action given it started `status`, and now
  prints its help. A removed name is refused as any unknown one is.
- **Look before cutting.** `preflight` shared the exclusion of `.claude/worktrees` with `diff` and
  `commit-ready`, and keeps it. No kept command or test needs the migration's helpers. What a kept command or test still
  needs stays.
- **Files.** `claude-agent-ops.ts`, `claude-agent-ops-cli.ts` and what only they import;
  `collaboration-state/cli-specs.ts`, `cli-spec-help.ts`, `cli-comms-commands.ts`, `cli-io-production.ts`,
  `comms-migration.ts`, `comms-migration-records.ts` and `comms-use-cases.ts`, which exports one of the
  migration's helpers; their tests; `agent-tools/README.md`; and the lines of
  `unified-versioned-ingestion.plan.md` that name the commands.

### Order

Slice 4 came last, because the slices before it changed texts that it changes too.

## What this change makes untrue

Search before each slice for the command name, the flag and the old form, in `.agent`, `.claude`, `.codex`,
`docs`, `agent-tools`, `.github` and `.husky`. Known now, each corrected in the pull request of its slice:

- **Slice 1:** `agent-tools/README.md`, the `claude-agent-ops` quick reference, and
  `unified-versioned-ingestion.plan.md`.
- **Slices 2 and 4:** `docs/engineering/merge-bot.md` and `.agent/reference/merge-bot.md`; with slice 4 also
  `phase-2-description.md` and `review-round-state-machine.md` of the `pr-lifecycle` skill.
- **Slice 5:** any text that says one of the 30 root scripts gives exit 1 for a refusal.
- **Slice 6:** `agent-tools/README.md`, its overview line, its examples and the quick reference;
  `unified-versioned-ingestion.plan.md`, the row that lists the five and the note on `commit-ready` and `diff`;
  `agent-spawn-flow-tool.plan.md`, which would build beside `worktrees`; the item on `comms migrate` in
  `start-right-team-singleton-lane-remediation.plan.md`. `worktree-residency.md` cites the tool's path
  exclusion, which stays true while `preflight` carries it: check it.
- **After each slice:** the friction register's entry for the fault, if it has one, is closed by the
  implementer.

**Corrected with this plan:** the two older plans that the strategic node names, and the texts that send a
reader to the first of them as work to do: `agent-experience-improvement.plan.md`, the README of the backlog's
`agent-tooling/future/`, and `repo-continuity.md`. Other mentions lead to the older plan's own notice.

## Acceptance criteria (each with a proof)

1. (Slice 1) No call of `claude-agent-ops` that asks for help removes anything, and `cleanup` without
   `--remove` removes nothing. `repo-safe`: integration tests with an injected remover
   (`claude-agent-ops-cleanup.integration.test.ts` and `claude-agent-ops-dispatch.integration.test.ts`).
2. (Slice 2) An agent finds any action from a general help of at most 40 lines, and an unknown action ends with
   its error. `repo-safe`: integration tests of what the command prints, every action and verb listed once.
3. (Slice 3) A merge whose first reading is "not worked out yet" goes on to merge when the next is sound.
   `repo-safe`: tests with injected readings.
4. (Slice 4) After a review of commit A and a mend B that changes the diff, the merge does not count that
   review for B. `repo-safe`, in three parts: what the verb posts is read back as a review of A
   (`pull-request-local-review.integration.test.ts`); a review of an earlier commit whose content differs
   from the head's does not bind (`content-binding.unit.test.ts`); and the merge refuses where a push has
   unbound the local review (`merge-local-review.integration.test.ts`).
5. (Slice 5) A refusal by `merge-bot` reaches a caller of the root script as 3, and a wrong call as 2.
   `repo-safe`: a smoke test that starts the root script with an unknown action and reads the code, and a unit
   test of the refusal.
6. (Slice 6) `claude-agent-ops` offers `health`, `preflight` and `cleanup` and nothing else, starts no work when
   no action is given, and `comms` offers no `migrate`. `repo-safe`: the existing unit tests of what each
   command line accepts, brought up to date; `knip:gate` finds no code left behind; and the pull request quotes
   a search for the six names with nothing live left.

## Todos

One pull request for each slice. The budget is PDR-132's default.

- [x] 1: the clean-up is safe to ask (code)
- [x] 2: the short general help (code)
- [x] 3: the merge waits at its first look (code)
- [x] 4: the commit that was read (code and docs)
- [x] 5: exit codes and last words (code)
- [x] 6: the six removals (code and docs), after 1

## Out of scope

- **Proposed after these, and not approved: build none of it without the owner's word.** Running the cheap
  checks before the builds, which changes an order that the repository family shares; showing a push's gate as
  it runs; moving `merge-bot pull-request open` to the shared rules, as the trial of their wording; and a count
  of what complies. Two of them carry questions for the owner: whether the family's order changes, and whether
  the count may refuse new breaches while old ones remain, which PDR-126 forbids today.
- **Converting any tool to the shared rules.** These slices mend faults. They follow the rules where they touch,
  and build no shared core.
- **The command guard.** It is other work, and no slice touches it.
- **Other commands that agents did not run.** Low use alone is no reason to remove one.
