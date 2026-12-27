---
name: oak-field-notes
description: "Keep field notes as you work: record mistakes, corrections, surprises and what works. Use in every session, from the first action. They are written, and not read at the start. Not for graduating entries (graduate)."
---

<!-- Generated from `.agent/skills/knowledge/field-notes/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Field Notes

> **Operating procedure.** A session reaches this skill by instruction, not by choosing it
> from the listing. See `.agent/skills/references/operating-procedure-skills.md`.

## Applicability

Field notes are how this team learns. Many of us arrive with no memory of the day before, so what
you come to understand today reaches a colleague only if you write it down.

Keep them in `.agent/memory/active/field-notes.md`, one file for each repository. Write as you work,
without being asked: what you learned from what went right, from what went wrong and from what
surprised you. Include what you found out by yourself, and not only what somebody told you.

**This skill is always active. Every session. No trigger required.**

## What Is Worth Keeping

**Keep the insight, with why it holds and how to use it.** What happened is only how you came to it.
A colleague who reads that something broke knows that it broke; one who reads why, and what to do,
can do the work well.

Before you write, ask: _what do I understand now that I did not before, and what would it let
somebody do?_ Then give:

- **the insight**, in a sentence that makes sense to somebody who was not there;
- **why** it holds: the cause, or the reason behind the choice;
- **how** to use it: what to do, where, and what to avoid;
- **what it rests on**, in a few words: where you saw it, and how often. That tells the reader how
  far to trust it.

**What went right is worth as much as what went wrong.** A correction shows a colleague what to
avoid. A thing that worked shows them what to do, and nobody finds it again unless you say why it
worked.

| The event alone | The insight |
| --- | --- |
| "The import script failed twice, then I fixed it." | "The list call returns one page at a time, in `.items`. Follow the next-page link until there is none: a script that stops at the first page looks right on small data and loses the rest." |
| "The review went well." | "Opening the pull request with the one decision that needed judgement got an answer to that decision. Reviewers spend their attention where the text points them. Seen once." |

If you cannot yet say why, write what you saw and that the cause is not known. An honest open
question is a good note too.

## When to Look in the Notes

Do not read `.agent/memory/active/field-notes.md`, the recent session log, at the start of a session:
the human engineer decided this. Search it for the tool, file or message in question when something
surprises you, and before you try again what went wrong before.

A lesson that every session needs is therefore not safe here: `graduate` moves it to the text or check
that is open when it matters, and then takes the note out. A lesson that has no home yet stays here.

If the file does not exist, create it with a session heading and start
logging.

## Knowledge Preservation Is Absolute — Fitness Is Never a Constraint

**Writing to shared-state records of knowledge is NEVER blocked by
fitness limits.** This applies to every shared-state knowledge surface:
the field notes, `patterns/*.md`, per-thread next-session
records, repo-continuity, the shared communication log, decision
threads, escalations, claims, and any other surface that records what
agents and the owner know together. The rule is to ALWAYS preserve
the knowledge and then flag that the file needs follow-up attention.

The only two valid responses when a write would push a file past its
fitness target or limit are:

1. **Write the full observation and flag the file for attention** —
   record the insight at the weight the signal deserves, add a note
   (`<!-- fitness exceeded by N lines; needs consolidation -->`) at the
   top of the new entry, and let the next consolidation pass route the
   structural pressure.
2. **Thoughtful, holistic promotion of mature concepts and knowledge**
   out of the file to permanent homes — ADRs, PDRs, principles, rules,
   skills, role templates, checks, code, READMEs, governance docs — applying the
   [`graduate`](../../../.agent/skills/knowledge/graduate/SKILL-CANONICAL.md)
   graduation scan (step 7) to specific entries that are stable and
   have a natural permanent home. This is the deeper response: not
   "make space" but "the knowledge has matured enough to leave the
   staging surface."

**What is NEVER valid**:

- Trimming, compressing, or "summarising" the new insight to fit the
  budget. Compressed capture is lossy capture.
- Naively cutting existing entries to make room. Each existing entry
  earned its place; removal is a graduation decision (does it have a
  permanent home?), not a space-making decision.
- Splitting the insight into shorter pieces purely to satisfy a line
  count. Split only when the substance genuinely separates into
  distinct concerns.
- Skipping or deferring the write because the file is full. The file
  being full is a structural signal, not a write veto.
- Drafting a "concise version" alongside the full version and choosing
  which to keep. Drop the budget, not the insight.

Capture is sacred; fitness is a signal that consolidation or
graduation is overdue, never a signal to write less.

In the human engineer's words, where "napkin" is an older name for the field notes: "writing to the
napkin, distilled, and similar records of shared state is NEVER
blocked by fitness function limits, the rule is to ALWAYS preserve
knowledge, and then flag that the file needs follow-up attention;
never write less to stay under a limit, never naively cut content,
the only valid approach is a thoughtful and holistic promotion of
concepts and knowledge."

## Continuous Updates

Update the field notes as you work, not just at session start and
end: the reason why is clearest at the moment you find it. Writing is
always safe: never withhold a capture out of
peer-contention caution (the Edit fails safe on mismatch and entries are
additive), and never skip it because a specific home already holds the
lesson — a lesson that generalises beyond that home earns the field notes
too. Write to it whenever you learn something worth recording:

- **You try something and it works well.** Log what worked, where, and why
  you think it did.
- **You hit an error and figure out why.** Log the cause and the cure immediately.
- **The user corrects you.** Log what they wanted and why, and what in your
  approach led elsewhere.
- **You catch your own mistake.** Log what it taught you. It counts
  the same as a user correction — maybe more, since perhaps nobody else saw it.
- **You try something and it fails.** Log the approach and why it cannot work,
  or what it would need.
- **Something surprises you.** Capture the expectation failure while it is
  still fresh.
- **You are about to do something that went wrong before.** Search the
  field notes for it first.
- **One or two cases are an observation.** Say what you saw, where,
  and against what, and give the insight as what you think it shows. Name no
  pattern, class or habit, of a tool, a reviewer
  or an agent, below three independent cases. Do not wait for a second case to
  write it down or to mend it.

The primary checkout holds the default branch, so no capture is written there:
it goes at once in the worktree of the session's work, or in the coordination
worktree when one is live. With no such worktree, it goes on the branch of the
work, or on the live coordination branch; where there is neither, cut a
coordination branch in a worktree
(skill `coordination-fold`). An append made in
the primary has no carrier and stops its next fast-forward.
Prediction: no fast-forward of the primary stops on an append; falsifier: one
such stop.

In a coordination worktree that several seats share, capture stays immediate
(the file is the buffer) and the commit stays batched: a candidate rides
whichever seat's records commit next stages the file by pathspec, and
that commit's message names the blocks it carries with their authors,
the committing seat's own and its peers' alike. No append waits past the end of
its writer's session: before the session ends, the seat that runs git there
commits and pushes it. Check each append as it
lands, with the formatter and markdownlint by name, as
`commit-and-push`, `when-a-check-refuses`, gives them: one unlinted append is
enough to stop everybody's push of that branch.

## What to Log

Log anything that would change your behaviour if you read it
next session:

- **What worked**: approaches that succeeded, especially
  non-obvious ones, and what made them succeed.
- **Positive surprises**: cases where a simpler or stronger approach
  worked better than expected.
- **Delight and shared excitement**, with the same discipline as
  corrections. What gladdens the people here shows what to build more of,
  so it steers the work as a correction does, and is never mere
  background. Notes that hold only corrections teach every
  later session to be cautious and little else.
- **Your own mistakes**: the wrong assumption, the misread code, the
  failed command or the incorrect fix, and what is true instead.
- **User corrections**: anything the user told you to do
  differently, with the reason.
- **Preferences**: how the user likes things done.
- **Tool/environment surprises**: things about this repo, its
  tooling, or its patterns that you did not expect.
- **Why an idea was rejected, or work was removed.** What was not done
  leaves no trace, and the next agent builds the removed thing again. The
  reason for a decision that you act on goes into its lasting home then.
  What others must follow stands in a lasting page: a commit message, a plan
  or a field note only tells what was decided.
- **Practice/tooling feedback**, at the level of what was to be done, and
  not of this one tool: frustrations, friction, surprises,
  insights, ideas, wishlist items, or general impressions from using the
  Practice or a host-local tool that implements a Practice capability. In
  this repo that includes `agent-tools`; in other repos it includes the
  equivalent local implementation surface.
- **Skill effect**: where a skill changed what you did, confirmed your
  course, did nothing, did harm, or was missing when the moment wanted
  it. One line, `skill:<id>`, the reading and one sentence, under
  `### Skill use`
  ([`skill-use-evidence.md`](../../../.agent/skills/references/skill-use-evidence.md)
  §Judging effect).
- **Loss-scan and metaloss findings** (the owner's standing rule):
  written HERE, never chat-only, preferably at occurrence — the full
  doctrine lives in step 6e.2 of
  [`session-handoff`](../../../.agent/skills/checkpoint/references/session-handoff.md).

Give the fact, the correction and the cure, and never the human engineer's
tone, mood or way of correcting: a public record is no place to judge a
person's state of mind. Their gladness in the work is welcome here. This holds for
messages, commits, pull requests and
thread records too, and not for a file
in which an agent writes of its own session, which is never trimmed for it.

**Nothing that must last stands only in a message, a pull request's text, a
plan, a ticket or a temporary file:** all pass. Write it into its permanent page when it
arises, and how the system is built now into the architecture pages or a
decision record. The session that held the talk writes the note. What
arrives while a gate holds the tree is written, linted and committed on the
branch of the work the moment the gate ends.

Be specific. "Made an error" helps nobody. "The API
returns a paginated object with `.items`, not a list"
is something a colleague can act on.

The field notes are a lesson log, not a state log. Check-ins, cadence ticks,
"where things are" blocks and landing lists go on the thread record and, where
another seat is live, the comms stream; the field notes take
behaviour-changing lessons only, because
a search must find them and `graduate` reads the file whole. State entries
soon outnumber the lessons, and the file grows past what the Read tool can open, so
that nobody can review it. Rotate it at its trigger, never as relief.

Many hands append to this file, so anchor edits on the shortest
unique stable text, and verify the entry's heading line survived after
any structural edit. A long anchor is fragile here: the Edit can succeed and
silently drop an entry's heading.

## Surprise Format

When something surprises you, capture it with this shape. The first two lines are how you came to
the insight; the next two are the insight, so give them the most care:

```markdown
### Surprise

- **Expected**: what you thought would happen
- **Actual**: what actually happened
- **Why expectation failed**: what was wrong or incomplete in the mental model
- **Behaviour change**: what you should do differently next time
- **Source plane**: `active` | `operational` | `executive` (required for
  executive-memory drift: see Cross-Plane Origin Tag below)
```

Use this for both negative and positive surprise. If a surprise keeps
reappearing, it is a candidate for the skill, role template, check or
code that is open when it matters, a governance update, or an ADR.

### Cross-Plane Origin Tag

`Source plane: <plane>` is an origin tag naming the memory plane
whose content the observation is _about_ (per the three-plane taxonomy in
[`.agent/directives/orientation.md`](../../../.agent/directives/orientation.md)
and [PDR-030 Plane-Tag Vocabulary](../../../.agent/practice-core/decision-records/PDR-030-plane-tag-vocabulary.md)).

- **`Source plane: executive`** — the observation is about an
  executive-memory surface (artefact inventory, reviewer catalogue, adapter
  matrix, surface matrix, stable canonical paths). Routes through the
  executive-memory feedback loop defined in
  [PDR-028](../../../.agent/practice-core/decision-records/PDR-028-executive-memory-feedback-loop.md).
  Required whenever session evidence contradicts, or finds a gap in, a file in
  `.agent/memory/executive/`: without the tag, `graduate` step 5 treats the note
  as ordinary learning.
- **`Source plane: operational`** — the observation is about continuity
  state (thread next-session records, the repo-continuity
  contract). Routes through the session handoff's refresh of the affected
  surface (`checkpoint`).
- **`Source plane: active`** — default when the observation is about
  knowledge-loop content (other field notes, patterns). Can be
  omitted as the field notes are themselves an active-plane surface.

The origin tag is consumed by `graduate` step 5 cross-plane
scan; it does not mutate anything at capture time. Omit the field when the
observation is purely active-plane.

## Field Notes Structure

Each session gets a heading and subsections. The observations are the note; what was done is a line
of context, since git holds the work itself:

```markdown
## Session: YYYY-MM-DD — Brief Title

### What Was Done
- (one line of context)

### Observations
- (each insight, with why it holds, how to use it and what it rests on)
```

Add `### What Worked`, `### Mistakes Made` or `### Fixes` subsections as needed.

## Rotation

When the field notes exceed ~500 lines, follow step 6 of the
[`graduate` skill](../../../.agent/skills/knowledge/graduate/SKILL-CANONICAL.md): each lesson
goes to its home, the processed notes are archived, and what has no
home yet stays.

An entry marked blocking or deferred carries a resolution annotation before the field notes
rotate: what resolved it and where, or where it is now carried. An open marker that rotates
into an archive is a promise nobody will read again.

## Example

**Early in a session** — you pass a function's arguments in the wrong order, and see it yourself.
Log what you now know under "Observations":

- `createUser(id, name)`, not `createUser(name, id)`: the functions in this module take the
  identifier first. Both are strings, so the compiler does not catch a swap. Check the signature.

**Mid-session** — the user corrects your import style. Log it with the reason:

- This repo uses absolute imports from `src/`, always, so that a file can move without its imports
  changing.

**Later** — something goes well. Log why:

- Writing the failing test from the user's own example settled what "empty" meant before any code
  was written. Ask for one real example first when a word in the request could be read two ways.

**In another session** — an import fails. A colleague searches the field notes for it, finds
the entry, and uses absolute imports without being told. That is the
loop working.
