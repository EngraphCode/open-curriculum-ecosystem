---
name: oak-one-home
description: Cut a file that steers agents (rules, rulings, notes, memory, copies) to one home per statement, deletion the default. Use when guidance repeats, conflicts or piles up, or one source of truth is asked for. Not for conserving knowledge (graduate).
---

<!-- Generated from `.agent/skills/knowledge/one-home/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# One Home

## Applicability

- **Use when**: a file tells agents how to act and is not the one place
  that statement belongs: a log of rulings, a page of working rules, a
  handover, a memory note, a list kept "in brief", a copy generated or
  mirrored from another file.
- **Not for**: knowledge, research, code or data, which are conserved
  (`graduate`, under its Conservation Invariant); the learning
  loop's own surfaces (field notes, patterns), which
  have a home and a procedure; a rule already in its one home, which is
  edited there. Whatever text you correct, "A text that is no longer true"
  holds.
- **Right looks like**: a verdict by kind, shown to the owner before
  anything changes; the file deleted whole; a few plain lines moved; a
  lesson not yet learned noted once in the field notes; the files that
  pointed to it mended in the same change.
- **Wrong looks like**: a shorter version of the same file; a summary
  kept beside its source; a pointer left where the file was; a line kept
  because it might be useful; a second rule written because the first
  did not fire.

## Goal

Anything that affects what an agent does is stated once, in the place an
agent meets it when it acts. Where a skill and another text say the same,
the skill keeps it, with its cases, and the other points there. Every other statement of it is gone, and git
holds the history.

## Workflow

1. **Name the reader.** Say who reads this file, at what moment of
   acting, and what decision it changes. A file with no reader at such a moment is deleted.
2. **Sort what it holds by kind**, reading whole where the file is small
   and saying which parts were read by title where it is not:
   - _history_: what was said, decided or done, and why;
   - _a decision about one piece of work_, finished, stopped or under way;
   - _a person's words with a reading attached_;
   - _conduct written to cure one mistake_;
   - _a copy_: a mirror, a generated file, a line that restates another;
   - _a limit that prevents harm_, or a fact an agent cannot work out.
3. **Give each kind its verdict.** Except for a quotation that no record
   holds (below), a statement has one of three ends: it
   is deleted, it moves as a plain line to its home, or it is written as
   an observation in the field notes. Deletion is the default, and the
   burden is on keeping.
   - History goes: git holds it.
   - A decision about one piece of work goes, or is in that work's own
     plan or state record already.
   - A reading of someone's words goes. It is a generalisation a session
     made, and it replaces judgement with obedience. A rule worth keeping
     stands in its own words. A quotation stays beside it only where it
     says best what holds, and a permission, a limit or a measurement
     keeps its date, since a later one may replace it.
     Before a quotation of the human engineer leaves a text, name in the
     verdict the live record that holds it whole, with its date where
     known. If there is none, leave it where it is and say so: it may be
     private, so do not copy it.
   - Conduct that cures one mistake goes from this file. Where a rule
     already covered the mistake, the fault is that it did not fire, and
     a second rule does not mend that. Where none did, the mistake is one
     observation: it is written in the field notes in a line, and the
     learning loop, which sees the other instances, decides whether it
     becomes a rule. A session does not promote it.
   - A copy goes, and so does whatever makes it.
   - A limit or fact stays only if it is simple, is not stated in its
     home already, and fits in a sentence or two. It moves to where the
     acting agent meets it: a limit on one thing, as data on that thing;
     a rule, in the entry file or as a line in a skill, on a page or in a check; a procedure, in a skill;
     where the work stands, in the state record.
4. **Bring the verdict to the owner before changing anything**: the kinds
   with rough counts, the few lines that move and where to, what was read
   whole and what was not. A large file is not a reason to keep it, and
   neither is the effort that went into it or the number of files that
   cite it.
5. **Make one change**: delete the file whole (but for a quotation that
   step 3 leaves where it is), move the few lines, write
   the observations, and mend every live file that pointed to it so that
   each reads as though the file had never been there. A dated
   record keeps its words. The link check skips `archive/` and
   `evals/results/` folders and
   `.agent/state/collaboration/handoffs/`; elsewhere it refuses a broken
   link, so the link alone changes form: its text stays, followed by the
   old path in backticks and a commit of the default branch that holds
   the file.
6. **Hold this skill to its own test.** A line added here is a rule in
   its one home; a line that restates another rule is deleted.

## A text that is no longer true

**Say what is so and stop.** A text on the present design names no idea that
is gone, not even to reject it: the sentence that rejects it invites the next
author to weigh it again. Read it as somebody who never saw the old design. If
they could rebuild it from your words, it is still there. The signs are
"rejected", "X was wrong", "A rather than B" where A is enough, and a list of
dead shapes; look for them in your own new words too. An inventory lists what
is present and when it comes into being. What is gone has no row; a superseded
record that is kept stays listed, marked so.

What stays: a prohibition without which a reader today would go wrong, the
options that a decision record weighed and why they lost, and why a plan was
stopped and what would change that. An order to remove something is ordinary
work, and goes when the work is done.

**What you do depends on its kind.** Change only what is yours, and report the
rest.

- **Living guidance**: correct it in place, with no banner and no second
  version under the first. While the human engineer is still deciding, two
  drafts may stand if they are labelled so.
- **A decision record, changed in part**: rewrite the clause to what is true
  now, and put what changed, why and on whose word in a dated entry. In an
  architecture decision record, a sentence that decides something new goes to
  the human engineer first, also when you would call it a fix. Who changes a
  record of the Practice Core stands in `graduate`.
- **A decision record that the work lags behind**: do not delete or soften it.
  It says how things should be. To make
  what is built agree with it is not the record's task. An
  audit asks instead whether a ticket, or a plan with a place in the order,
  carries each thing that is not yet true, and has one made where there is
  none; it searches the live and the frozen plans before it says so. A dated
  entry in the record tells what has moved, and never what is promised.
- **A decision record, wholly replaced**: keep the file and its number, mark
  it, and let the old and the new name each other. A name that others resolve,
  such as a decision's number, keeps resolving, to the successor.
- **A plan**: replace it, narrow it or close it.
- **A dated record or quoted evidence**: leave its words. If it is wrong and
  somebody may act on it, put a dated note beside the place. If a new check
  refuses its form, correct what the check reads.
- **An archive**: leave it, and correct the live text that points to it. A page
  that explains the past and is still cited moves to the history folder, with
  one line on what holds now.
- **Private, secret or forbidden content** is the one kind that is removed
  everywhere, archives included. Report a secret at once and before you remove
  it, since git still holds the old text.
- **Asked to take something out of the record**: search every place that it may
  have reached (memory files, field notes, messages, commits, pull requests,
  and each page that a lesson was copied to), and confirm that it is gone from
  each before you say "done".

## Done When

- The owner has decided on the verdict, and
- the file is gone or holds only what has no other home, no live file
  points at what was removed, and the checks pass.

## Failure Handling

A statement worth keeping whose home cannot be named is a finding. Either
its kind was misjudged, and it is sorted again, or its home is missing,
and making that home is part of the verdict brought to the owner at step
4. A line that only might matter is deleted: git returns it if it is
missed.

## Related

- `.agent/skills/knowledge/field-notes/SKILL-CANONICAL.md`: where an
  observation is written.
- `.agent/skills/knowledge/graduate/SKILL-CANONICAL.md`: how an
  observation becomes a lasting lesson, and the opposite motion, for
  knowledge that must not be lost.
