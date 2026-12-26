---
boundary: B4-Engineering-Operations
doc_role: policy
authority: agent-tools-shared-rules
status: active
last_reviewed: 2026-12-23
---

# The shared rules for agent tools

**Status: accepted, wording open until tried on one `merge-bot` command.** The owner accepted these
21 rules on 23 December 2026 as the standard that every agent tool must end up meeting. The tools do
not meet it today, and accepting it started no conversion. The plan is
[Agent tools that cost no wrong turns](../../.agent/plans/strategic/agent-tools-that-cost-no-wrong-turns.plan.md).

They hold for every command that an agent runs in this repository: the topics of `agent-tools`, the
scripts that run on their own, the validators, the hooks, and `oaksearch`. Hooks answer to rules 7, 10
and 17 to 22 only, because their platform sets the form of the rest. A rule says what a tool does, and
names no library. A path with no first folder is under `agent-tools/src/`.

**When you design or review anything that agents use** (a command, a watcher, shared state, a check, a hook), weigh
how it is to use. That it works does not finish it: tests show that a command works, not that an agent will use it
rightly. No use that looks right may change the wrong thing. A line of success over a wrong write is the worst fault.

**How to use this page now.**

- **A new command** follows the rules as far as the present code allows. The shared parts that some rules
  name are not built yet; do not build a private copy of one.
- **An existing command** is brought into line only by a plan that may start, as the skill `plan` says.
- **Where a rule works badly,** say so where the work is, and the rule is changed here. Do not work round it.
- **Where a directive, a standing decision record or an owner ruling says otherwise,** that text holds until it
  is amended.
  Known now: ADR-088, "Keep Exceptions For", and the ruling quoted in `agent-tools/eslint.config.ts`
  that leaves the no-throw rule off (rule 19); ADR-167, "No rotation, no truncation, no TTL" (rule 20), and
  its PreCompact observer, which exits 1 when it cannot log its own failure (rule 17).
- **Beside this page** stand [PDR-055](../../.agent/practice-core/decision-records/PDR-055-cli-affordance-set-discipline.md),
  the general discipline for any repository, and the
  [operational requirements](agent-tools-operational-requirements.md) on volume, latency and budgets. Where two
  speak of the same thing, the stricter holds.

**Not decided yet:** how the checks named below are switched on. Whether one may refuse new breaches
while old ones remain is the owner's to decide, because PDR-126 forbids it today. _Check_ below names the
check that would prove the rule. None of them is built for this standard. A test named there that runs in
process is given its inputs, and does no real reading, writing or starting, as the
[testing strategy](../../.agent/directives/testing-strategy.md) requires.

There is no rule 16: the numbers are kept from the draft, so that notes on it still point at the right
rule.

## What a command is asked

### 1. Each command is declared once

A command has one declaration: its name, one line on what it does, whether it is a check, a reader or a
writer, its flags, one example, and any exit code whose meaning needs more words. Each flag has a kind,
whether it is required, its default or where the default comes from, its allowed values, whether it may
be repeated, and one line of help. A flag that is refused on purpose is declared too, with the reason and
what to do instead. The reading of arguments, the help and the list of commands are all made from the
declaration. Importing the file starts nothing.

- **Why:** help that is written by hand leaves out required flags and drifts from the code.
- **Check:** a type for the declaration, and a test that computes the commands from the package scripts
  and the router, both passed in as data.

### 2. Asking for help is free

`--help` or `-h`, in any place before words that belong to a child program, prints the help of that level
on stdout and exits 0. It reads, writes and starts nothing. Text given as the value of a flag is not a
request for help.

- **Why:** a request for help has run the command itself.
- **Check:** the test of rule 1 calls each command with `--help` and with seams that fail on any read,
  write or start.

### 3. What is not understood is refused before any work

An unknown flag, action or word, a flag with no value, a missing required flag, or a single flag given
twice is refused before anything is read or written. The shape of the call is judged first, and values
that need a read (rule 9) after it. The refusal prints the full help of that command, then the error as
the last line, and exits 2. `--flag=value` means `--flag value`. A separate word that starts with a dash
is not taken as a value, except `-` for stdin, and except for a flag that copies another program's, such
as `-m` of `git commit`. One `--` before the action and one after it are dropped, because `pnpm` passes
them on. Any other `--` is refused, unless the command hands words to a child program.

- **Why:** words dropped in silence turn one request into another.
- **Check:** the test of rule 1 calls each command with a flag that does not exist, and expects exit 2,
  the help, and the error last.

### 4. The same thing is asked for in the same way, and only when the caller alone knows it

The tool finds the clock, the checkout, the default branch, the caller's identity and the shared state. A
flag may override each. The same thing has the same flag name, meaning and default in every command. A
command works on the checkout that it was started in, from any folder in it. That checkout wins over
`CLAUDE_PROJECT_DIR`, and a relative path is read from its root. One thing is different on purpose:
claims and messages live in the primary checkout, so a command started in a linked
worktree reads them there
([ADR-197](../architecture/architectural-decisions/197-coordination-home-owns-registry-state.md)),
and says so in its help. A choice that would be dangerous to assume stays required, and its help says why.

- **Why:** siblings that want different flags must each be learned, and a check that reads another
  checkout passes for the wrong reason.
- **Check:** a test over the declarations: one name has one kind, one meaning and one default, and a flag
  for the clock or for shared state is never required. A lint rule: only `core/repo-root.ts` reads
  `CLAUDE_PROJECT_DIR`.

### 5. What a command makes can be listed, shown and corrected

A tool that keeps records has `list` and `show`. `list` filters by who, thread, kind, time and state, and
the states are the tool's own closed set. For messages that set includes "waits for an answer". A tool
that creates a thing, here or on a hosting service, can also correct it and withdraw it. In a record that is
only ever added to, it does both by a new record.

- **Why:** a record that cannot be listed is searched for by hand, and one that cannot be corrected is
  made again.
- **Check:** a test over the declarations: a tool with an action that creates has the actions that list,
  show, correct and withdraw.

## What a command answers

### 6. Four exit codes, chosen in one place

| Code | Meaning                                                                                    |
| ---- | ------------------------------------------------------------------------------------------ |
| 0    | Done, or already so. A reader exits 0 when it could read, whatever it read                 |
| 1    | The tool could not do it, or broke                                                         |
| 2    | The call was wrong, and nothing was done                                                   |
| 3    | The tool worked and the answer is no: a refusal by a rule, or a check that found something |

One shared function turns the outcome into the code. There is no "passed with a warning". A command that
starts another program turns that program's codes into these. If the child hides why it stopped, as
`git push` hides which gate said no, the code is 1. A command that only passes a program through keeps
its code, and says so in its help.

- **Why:** a caller that cannot tell a refusal from a breakage tries again when it should stop.
- **Check:** a type: a handler returns an outcome and never a number. A lint rule: `process.exit` and
  `process.exitCode` only in the shared edge and in hook shims. The test of rule 1 reaches each declared
  code through the command's own `run`.

### 7. The answer is on stdout, and everything else is on stderr

Stdout holds the answer and nothing else. Progress, notes and errors go to stderr. With `--json`, stdout
holds one object for every exit, wrong usage included, and its `kind` names the outcome. A command that
streams may write one object a line. Every id is printed with its label. Text that comes from outside is
cleaned of control characters in the one place that writes.

- **Why:** an id printed with no label has led a caller to make a second record.
- **Check:** a lint rule: only the shared edge writes to a stream, and no handler is given a stream it
  could write to. The test of rule 1 parses stdout under `--json` for a wrong call.

### 8. A failure says what failed, on what, and what to do next

A failure is a plain object: `kind`, `code`, `what`, `next`, `retry`, and where they apply `changed`,
`findings` and `cause`. Each tool has its own closed set of codes. `what` names the thing that failed. It
carries the message of the program underneath if that is one line. If the child printed more, `what` gives
its exit code and its own last line, and says that the rest is above. A cause is stated only if the tool
saw it, and a guess is called a guess. Paths are given from the root, with the checkout named where there
could be two. A "no" always comes with its reasons. The tool's last line on stderr is
`<command>: FAILED (exit 1) <CODE>: <what>. Next: <step>`, with `REFUSED (exit 3)` for a no and
`WRONG CALL (exit 2)` for wrong usage. If no step is known, it says so. A package runner may add lines of
its own after it.

- **Why:** an error with no subject or no next step costs a search for what the tool already knew.
- **Check:** a type with `what`, `next` and `retry` required, and a test that the last line is made from
  it. Whether the step is the right one is for a reader to judge.

## What a command does

### 9. A value is checked before it is used

A reference must point at something that exists. A short id is accepted when only one record fits. A path
must stay inside the repository and pass through no link. A number has bounds. An unfilled placeholder is
refused. An identity that is passed in is compared with the registered one. A refusal shows the nearest or
the allowed values. A record that cannot be read, or a key that is not known, is reported and never
dropped, and the rest is still read.

- **Why:** an answer has gone to a message that does not exist, and one unreadable record has hidden all
  those behind it.
- **Check:** a type: the kinds `reference`, `path`, `integer` and `text` each carry their check, and
  `integer` cannot be declared without bounds. One test for each kind, in `core`.

### 10. A result never says more than was seen

A success ends with one line: what changed, or "nothing changed"; how much was looked at; and what was
not. What a tool leaves out by design is in its help, and is counted in that line when it was met. A check
that looked at nothing fails, unless its declaration says that nothing is normal, and then it says
"nothing to check". Work done in part is called partial, and each part is named. A figure says what it
covers and when it was taken. A run that measures records the commit, the versions and the command.
Nothing is claimed before it has happened.

- **Why:** success reported after half of the work, or after an empty scan, is relied on.
- **Check:** a type: a success carries `changed`, `looked at` and `not looked at`, and the edge turns a
  check with nothing looked at into a failure. Whether a count is right needs the tool's own test.

### 11. A failed run says what it left, and can be run again

A failure of a command that writes says what was changed: nothing, these parts, or not known. It says
whether the same call may be made again. Made again, the call finishes the parts that are missing and does
not repeat those that were done. A failed run leaves nothing that blocks the next one. Once a write has
landed, a later fault is reported as "partial" and never as a plain failure.

- **Why:** a write that landed and was reported as failed is made twice.
- **Check:** a type: `changed` is required in every failure of a writer. A test in each writer fails it
  half way and runs it again.

### 12. A long command shows that it is working, and waits for what will pass

A command that can take more than ten seconds writes to stderr as it goes, and nothing holds that output
back. A state that clears by itself, such as a lock, a check still running or a service that says "try
again", is waited for. The longest wait is in the help, can be set by a flag, and is by default shorter
than the time after which the host stops a command. At the end of the wait the command says what it was
waiting for, and that the same call may be made again.

- **Why:** a silent command cannot be told from a dead one, and a failure for a state that would have
  passed is run again by hand.
- **Check:** a type: a result has no field for held-back progress. A command that waits must declare its
  longest wait.

### 13. A command makes the empty state it needs

If a state file is missing in a fresh checkout, the command that needs it makes it, empty and valid. A
file that is there and cannot be read is a failure, and is never replaced.

- **Why:** a fresh checkout should not need a file made by hand.
- **Check:** a test that runs each declared writer against an injected state store that is empty.

### 14. State that seats share has one writer at a time

A command that changes a shared file takes the shared lock, reads the file again under it, and writes it
whole. If the file has changed since the caller read it, and the change matters to the call, the command
refuses and shows the change. A thing that only one seat may hold is taken by a command under that lock. A
message is not a lock.

- **Why:** two seats have held one landing slot.
- **Check:** an import rule: `collaboration-state` takes every function that writes a
  file from `core`, and none from `node:fs`.

### 15. A check reads what git holds, and something runs it

A check takes its files from git: the staged content for a commit, the tracked files of the checkout
otherwise. A tracked file that is missing from the folder is named as such. An untracked file is not
judged, generated or not, unless the declaration says that the check reads built output. Every command
declared as a check is run by a git hook, a gate script or a workflow. Tests, smoke tests among them, are
not commands and have their own runner.

- **Why:** a commit has been refused for an untracked file, and a check that nothing runs fails unseen.
- **Check:** a test over the declarations: each check is reached from a hook, `pnpm check` or a workflow,
  found by search. An import rule: a check lists files only through `core`.

### 17. A hook answers in the form its platform reads

A guard exits 0 with one decision, or 2 when it could not decide, a defect of its own included. A guard
that is not built yet exits 0 with no decision, as
[ADR-223](../architecture/architectural-decisions/223-perishable-claims-carry-risk-based-freshness-metadata.md) rules in its amendment on guard failure,
and the agent is told, not only the log. An observer always exits 0, and prints nothing that the platform would take as an instruction. A git
hook exits 0 or not 0 and names the step that stopped. A refusal says which act was refused, why, and
which command to use instead, or that there is none and who can decide. A path in the settings that leads
to no guard is a fault that a check finds.

- **Why:** a misspelt path that reads as "not built" turns a guard off in silence.
- **Check:** a type for each sort of hook, and a test over the hooks that the settings register.
  `validate-pretooluse-guard-routing` checks that each path is one that the build makes.

### 18. A guard judges the command, and not the words in it

A guard reads a shell line as the shell would, and judges each command in it by its own words. Text inside
quotes, a heredoc or a file being written is data, unless a shell is told to run it. Every spelling of a
barred act on the line is barred: joined, reordered, wrapped in another command, or written another way. An
act inside a script file that the line starts is not seen, and the guard's own documents say so. A check of
a commit message looks for a footer only in the footer.

- **Why:** a guard that matches text refuses notes that only mention a command.
- **Check:** a type: an entry that names a command has only the parsed form. A table of cases, each with
  its harmless twin, run through the built guard. An entry on the text of a file still matches text, since
  the text is what it judges.

## What is inside a tool

### 19. An expected failure is returned, and not thrown

A function that can fail returns a `Result`. Nothing in the workspace throws, tests included. What still
arrives as a thrown value, from Node or a library, is caught where it is called, or it is a defect: the
edge exits 1, says that the fault is in the tool, and shows the stack when asked. In a guard the edge exits
2 for a defect, so that the call is blocked with its reason. Outside tests, `unwrapOrThrow` and `fail` are
not used.

- **Why:** rules 6, 8 and 11 need the failure as a value.
- **Check:** `@oaknational/no-throw-statement` as an error for the whole workspace, switched on when the
  last throw has gone. `unwrapOrThrow` is barred as an import outside tests.

### 20. A log has a purpose, a reader and an end

Each place that appends to a log declares why, who reads it, its limit in size or age, and which fields it
may hold. The file is readable by its owner only, from its first byte. No log holds the content of a
command, a message or a file, or output from outside as it came. Records of use follow this rule.

- **Why:** a log with no reader and no limit is cost and risk with no use.
- **Check:** a type: the one append function takes the declaration. A lint rule: nothing else appends.

### 21. Imports go one way, and a folder has one door

`core` imports nothing above it. No tool imports a validator. Only `bin` and tests import the file that
starts a tool. Code in one folder imports another folder only through its `index.ts`, which holds exports
and no code. `core` needs no door: every file in it is public. The package exports nothing. A file that
something outside reaches by its path is found by a search, and a test imports it.

- **Why:** it settles which code may be shared, which rule 22 needs.
- **Check:** `.dependency-cruiser.mjs`, one rule for each sentence.

### 22. What two tools share is defined once

The result of a command, the failure, the start of a child program, the call of `gh`, the split of text
into lines, the test for an error code of the system, the lock and the writer of state each have one
definition, in `core`. A second tool that needs any other thing moves it there.

- **Why:** two copies part, and a private copy has broken valid records.
- **Check:** import rules: only `core` imports `node:child_process` and `cross-spawn`, and only `core`
  names the program `gh`. A new copy of a type is not caught by any check, so a reviewer looks for it.
