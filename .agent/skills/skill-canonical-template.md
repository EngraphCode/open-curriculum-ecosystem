# Skill canonical template

Copy the block below into a new `SKILL-CANONICAL.md`, then follow the
guidance under it. The same guidance governs a rewrite of an existing
skill's description, title or body.

```markdown
---
name: skill-name
classification: active
description: "<What it produces, verb first>. Use when <the situations that call for it>. Not for <the nearest neighbour> (<that skill's name>)."
---

# Skill Name

## Applicability

- **Use when**: <the situations in full, with the surfaces and files they touch>
- **Not for**: <each near miss, and the skill or rule that owns it>
- **Right looks like**: <the observable shape of doing it well>
- **Wrong looks like**: <the named failure shapes>

## Goal

<The outcome, and the state the work is in when it is done.>

## Workflow

1. <First step, as an imperative.>

## Done When

- <An observable condition.>

## Failure Handling

<What to do when a step cannot be completed.>

## Related

- `<repo-root path>`: <why a reader goes there>
```

The block is the workflow layout; the layouts and their components are
under "The body" below.

## The description

The description is what a session reads when it decides whether to open
the skill. It is at most 250 characters, each Unicode code point counted
once, on one line. A skill with several modes, each answered by its own
reference file, may run to 400: it lists those files as `metadata.modes`
in its frontmatter, as
`.agent/rules/skill-naming-and-description-quality.md` says.

1. **First sentence: what the skill produces.** Start with the verb.
   Name the outcome, never the mechanism, and never "This skill".
2. **`Use when`: the trigger.** Write the situations in the words a
   session would think at that moment: the task, the surface, the file.
3. **`Not for`: the nearest neighbour.** Include it only when another
   skill or rule owns a situation that reads like this one, and name
   that owner in parentheses. Leave the clause out when there is none.
4. **Keep what routes; leave the rest out.** A session chooses from the
   description alone: the body and its Applicability section are not
   shown until the skill is opened. The test for any clause is whether
   it changes which skill a session picks.
   - It stays when it is a distinct kind of trigger, a limit on where
     the skill runs (a host, a seat, a scope), or a near miss.
   - It goes to the body when it is one quoted instance of a kind
     already stated, a step, a rule the skill enforces once chosen, or
     what right and wrong look like.
   - History and dated incidents belong in a record, never in the skill.
5. **Quote the value** when it holds a colon followed by a space.

When shortening a description that already exists, list each of its
`Use when`, `Not for` and host clauses and mark each one kept, folded
into a broader clause, or moved to the body with the reason. Make room
by cutting steps, never by cutting a trigger. Add no neighbour the
former text and the body do not support. Where two skills' bodies claim
the same situation, report the overlap; a `Not for` clause does not
settle it.

Three that meet the bar:

| Skill            | Description                                                                                                                                                                                                                                               | Characters |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| `commit`         | Create a conventional commit that meets this repository's commit checks, staged by explicit path. Use for every commit, in any checkout. Not for pushing or opening a pull request (pr-lifecycle).                                                        | 194        |
| `semantic-merge` | Merge agent memory and state files (field notes, repo-continuity, distilled, thread records, registers) by reconciling concepts, not lines. Use when a merge, rebase or cherry-pick would combine diverged copies. Not for code branches (complex-merge). | 249        |
| `pr-lifecycle`   | Take a pull request from before opening to merged: description, review harvest, triage, settled rounds, the merge door. Use when opening, shepherding, reviewing or merging one. Not for the commit itself (commit).                                      | 212        |

Count a draft with `python3 -c 'print(len(input()))'`, pasting the
one-line draft at its prompt. That counts code points, as the skill-form
validator does, and the shell never reads the draft's backticks.

## The title

The canonical has one H1, and it is the skill's name: hyphens written as
spaces, each word capitalised. `user-value` is `# User Value`;
`start-right` is `# Start Right`. A word with an established
written form keeps it: a skill named `api-docs` would be `# API Docs`, and
one named `tsdoc-audit` would be `# TSDoc Audit`.
The title carries no subtitle, dash or parenthesis. What the skill does
is the description's first sentence.

## The Applicability section

`## Applicability` sits directly under the title and calibrates a reader
who has already opened the skill. It expands the description's two
clauses and adds the two the description has no room for: what right
looks like and what wrong looks like. It never replaces the trigger in
the description, because a session that has not opened the skill cannot
read it.

A skill that a directive, a rule or a session workflow names carries the
operating-procedure line between its title and this section; the line and
the register are in `.agent/skills/references/operating-procedure-skills.md`.

When an existing description is shortened, its former text moves into
this section word for word, so nothing it said is lost before the body is
next revised.

## The body: layouts and components

A body is assembled from named components in a fixed order. A layout says
which components one kind of skill uses. Sections that belong to one skill
alone sit between the components, under their own names.

### Components

| Order | Component             | Holds                                                                    |
| ----- | --------------------- | ------------------------------------------------------------------------ |
| 1     | `## Applicability`    | Use when, not for, right looks like, wrong looks like                    |
| 2     | `## Goal`             | One paragraph: the outcome, and the state the work is in when it is done |
| 3     | `## Before You Start` | What to read or hold before the first step, as a list                    |
| 4     | `## Workflow`         | The numbered steps, each an imperative                                   |
| 5     | `## Invariants`       | What holds at every step, whatever the step                              |
| 6     | `## Done When`        | The observable conditions that end the work                              |
| 7     | `## Failure Handling` | What to do when a step cannot be completed                               |
| 8     | `## Related`          | The rules, records and skills a reader may need next, by repo-root path  |

A component keeps its name exactly, so that a reader, and a check, can find
it. A component the skill has no use for is left out; an empty one is never
kept as a placeholder.

### Layouts

The three layouts are the three layers of
`.agent/skills/references/skill-composition.md`.

| Layout    | For                                                       | Components, in order                                                                                                        |
| --------- | --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Workflow  | One bounded task with ordered steps                       | Applicability, Goal, Before You Start, Workflow, Done When, Failure Handling, Related                                       |
| Programme | A composition that runs other skills towards an end-state | Applicability, Goal, Workflow (the skills it runs, in order, each named and never restated), Invariants, Done When, Related |
| Mode      | A way of thinking, entered and not executed               | Applicability, the mode's own named sections, Done When, Related                                                            |

A body states current requirements in the imperative. A skill names
another skill; it reads another skill's file only where it is a programme
running that skill.

### Folders

A skill follows the layout of the Agent Skills specification
(<https://agentskills.io/specification>). The canonical holds the
operational core, and everything else has a folder:

| Folder        | Holds                                                                          |
| ------------- | ------------------------------------------------------------------------------ |
| `references/` | Detail, variants and complexity, each file linked from the step that needs it  |
| `scripts/`    | Tools the skill runs                                                           |
| `assets/`     | Templates and files the skill's output uses                                    |
| `evals/`      | The skill's evaluations (`evals.json`) and their retained results (`results/`) |

A folder is present only when it holds something the skill uses.

## The limits

A platform hands a session the whole of a skill's text when the skill is
loaded, and after a compaction keeps only the head of it. So the core is
short, and the detail sits in a file named at the step that needs it.

| Limit | Bound                     | Counted on                                                                                                            |
| ----- | ------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Lines | Fewer than 500            | `SKILL-CANONICAL.md`, frontmatter included                                                                            |
| Body  | At most 14,000 characters | `SKILL-CANONICAL.md` after its frontmatter, without the blank space before and after it, each Unicode code point once |

- **The body bound is 5,000 tokens,** the Agent Skills specification's
  recommendation, stated in characters so that a check gives the same
  answer every time. The nine largest bodies, counted on 2026-12-04, ran
  from 2.71 to 2.94 characters a token, 2.85 on average.
- **A reference every use must read counts.** A file the skill tells
  every use to read in full is part of the core: its lines and characters
  are added to the canonical's for both limits. A reference opened at one
  step has no limit here.
- **Nothing is compressed to fit.** A skill over a limit moves detail to
  `references/`, history to the record that owns it, tools to `scripts/`
  and templates to `assets/`. Every reference is one link from the core.

## Evals

Every skill has evals. That means:

- **A suite** in `evals/evals.json`. Its `standing` is `real` when it meets
  the test below and `placeholder` when it does not. Set `real` before the run
  that counts, since the run keeps the value; set it back to `placeholder` if
  the suite then fails the test. A new skill's suite is real.
- **A retained result** of that suite under `evals/results/`: the run's
  manifest, its answers and its grades. A run's traces are not committed.
- **A trigger suite** where the skill is reached by its description: requests
  in real words that do not name it, near misses that should leave it silent,
  and every miss read. A skill reached by a directive, a rule or a workflow
  has one only for an owner's words that ask for it without naming it
  (`.agent/skills/references/skill-use-evidence.md`).

### The test of a real suite

1. **The case comes from a real failure:** one seen in a session, one seen on
   the skill's earlier text, or a tempting act this repository forbids.
2. **The prompt is the situation as an agent meets it.** It does not name the
   skill or hand over the answer.
3. **The session without the skill tried, and decided worse.** Where a change
   is tested, that is the session with the earlier text (step 9 of
   `.agent/plans/runbooks/skill-review.plan.md` says how to run it). Read that
   side first, from a look with `--runs 1`, before the full run, `--runs 3`, is
   paid for. If it did as well, the case shows nothing: redraw it, or do
   without the skill. If it only said that the skill was missing, redraw the
   case.
4. **A person who never read the skill would call that answer worse,** for the
   reason the assertion gives. An assertion makes one claim and uses no number
   or term found only in the skill. A house command may be asserted, labelled a
   guard: it is not proof that the skill helps.
5. **A twin case shows where the skill should hold back.** Point 3 does not
   apply to it: the session without the skill may do as well. It fails when the
   session with the skill acts where it should not.
6. **The expected decision is written first,** before any run, with the cases
   the change should mend and the loss that would restore the earlier text. The
   wording of the assertions is settled after the look, and says the same as
   `expected_output`, or the result hangs on which of the two is read. Both
   stand fixed before the run that counts.
7. **The default judge model never decides alone.** A text search of the kept
   answers decides where one can. A person, or a session that wrote neither the
   skill nor the cases, reads the rest, on both sides.
8. **The decision is written: keep, change or restore.** With three runs a
   side, a difference of less than two counts for nothing. Two or more is a reason to
   read the answers, not proof: moving a skill's text, with no word changed,
   has shifted one case by three and another by two
   (`.agent/skills/change-custody/pr-lifecycle/evals/README.md`). The decision
   rests on the answers read, and says so.

"No difference shown" is recorded as that, never as a pass. A run in which the
skill did not load says nothing about whether it helps.

### When a skill changes

A change to what the skill has an agent do, or to when it is used, carries a
real suite, its run and the written decision in the same pull request. A
placeholder that is edited, or rerun to support a change, is replaced and not
patched.

Correcting only a typing slip or a broken link, where nothing the skill tells
an agent to do changes, needs no run and no new evals (the owner, 24 December
2026). A renamed file or a wrong fact about a tool counts as such a fix only
where no act changes; that part is our reading of his answer. The pull request
says that nothing an agent does has changed, and the reviewer checks it by
comparing the two texts.

A restructure needs a real suite too, run on the text before it and on the
text after it.

The build holds what a check can decide. `validate-skill-form`, in
`pnpm repo-validators:check`, refuses a canonical file over either limit, a
skill without `evals/evals.json`, a skill with no run folder under
`evals/results/` that holds a `result-cases.json`, a suite with no standing,
and a real suite whose prompt names the skill in a form the check knows. Which
references every use reads, and the rest of the test, are held by review.
