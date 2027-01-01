# Operating-procedure skills

Some skills are how this repository works, and a session reaches them
because something it has already loaded tells it to. This page says what
they are, why they are skills, which ones they are, and how the others
differ.

## What an operating-procedure skill is

A skill is operating procedure when a directive, a line that every session
loads, or a workflow that opens or closes a session names it. The session did not pick it from the
skill listing. `AGENT.md` sends every session to `start-right` and
every commit to `commit-and-push`; `checkpoint` offers `retrospective`.

Two consequences follow.

- **The invocation count says nothing about it.** A session that reads the
  file because it was told to makes no invocation. `field-notes` is read every
  session and is central to how the Practice learns; counting invocations
  would read it as unused.
- **Its description is not what gets it used.** The instruction is. The
  description still has to be accurate, for the session that meets the skill
  in the listing first.

## Why they are skills

The steps of a procedure cost a session nothing until the work reaches
them, since a skill is loaded only then; one short line that every session
loads says when that is. A skill is also the one form every supported platform loads by name, so the same
procedure reaches a session on each of them.

## How the label is shown

Each operating-procedure skill carries one line under its title:

```markdown
> **Operating procedure.** A session reaches this skill by instruction, not by choosing it
> from the listing. See `.agent/skills/references/operating-procedure-skills.md`.
```

Five skills are in the register and carry no line. `plan` and `write-code`
came into it on 2026-12-27, when `AGENT.md` began to name them, and their
own texts do not say so yet. `under-the-hood` is
served to people by the MCP app, so its body takes no note about this
repository's listing. `metacognition` is reached by instruction and is not
a procedure. `update-dependencies` is named by a directive for its
whole-estate pass and is also chosen from the listing for an advisory or a
bump, so the line would misdescribe it.

## A practice is not a procedure

`metacognition` is a different class of thing from the rest of the
register. It is a practice: it is entered, not executed, and what it
changes is how the thinking is done, not what is done next. The owner's
words: "it's not a list of constraints or guides, it's a practice that
creates fundamental changes in the structure of thought". It has no steps
to complete and no output to hand over, so a count of invocations, a
checklist and a done-when condition all misdescribe it. The practice
itself is the skill's own text. Procedures enter it at their moments of judgement.

## The register

The register holds each skill to which a directive, a line that every
session loads, or one of the session workflows (`start-right`, `graduate`,
`checkpoint` with its session handoff) sends a session for the procedure.
A text that only uses a skill's name to explain something else does not
count.

| Skill | Reached from, or at |
| --- | --- |
| `commit-and-push` | directive `AGENT`, `agent-collaboration`, `validation-strategy`; every commit and push, and a check that refuses; reference `cloud-environment-routing` |
| `comms-channels` | a message to another live seat; workflow `graduate`, `start-right` |
| `complex-merge` | a merge of two branches that have moved far apart |
| `concept-exploration` | directive `principles`, through the decision lenses of the skill `reason` |
| `graduate` | directive `agent-collaboration`, `continuity-practice`, `operationalisation-contract`; workflow `start-right`, `checkpoint` |
| `coordination-fold` | a coordination branch 72 hours after its cut |
| `cricket` | workflow `start-right` |
| `inter-practice-collaboration` | a session whose worktree and coordination home are in different repositories |
| `metacognition` | a practice, not a procedure; directive `AGENT`; workflow `start-right`, `checkpoint` |
| `field-notes` | the entry files `CLAUDE.md` and `AGENTS.md` |
| `plan` | directive `AGENT` |
| `pr-lifecycle` | directive `AGENT`; a pull request opened, reviewed or merged; workflow `start-right`, `checkpoint` |
| `proportionality` | directive `principles`, through the decision lenses of the skill `reason` |
| `reason` | directive `principles`; workflow `start-right`, `checkpoint` |
| `retrospective` | workflow `checkpoint` |
| `semantic-merge` | directive `continuity-practice`; a merge that touches memory or state files |
| `set-up-worktree-lane` | directive `AGENT`; a worktree cut for a lane; reference `cloud-environment-routing` |
| `start-right` | directive `AGENT`; workflow `checkpoint` |
| `ticket-management` | the owner's ruling that it is operating procedure; a change to a ticket |
| `under-the-hood` | directive `AGENT` |
| `update-dependencies` | directive `secops`, for the whole-estate pass; also chosen from the listing |
| `write-code` | directive `AGENT`, `tdd-as-design`, `testing-strategy` |
| `checkpoint` | directive `continuity-practice`, `definition-of-delivery`; workflow `graduate`, `start-right` |

## The other kinds

A skill outside the register is one of three things.

| Kind | What it is | Where it goes |
| --- | --- | --- |
| On demand | Chosen from the listing when a task calls for it, however rarely | Stays a skill; its description is what gets it used |
| Dependency | Read by one other skill, by a sub-agent template or by a test, and by nothing else | A reference file or component of its one reader |
| Unused | Neither invoked nor read by anything a session loads | `.agent/skills-under-assessment/`, until the owner decides |

On demand: `agree-goals` (the Lead Coordinator's definition also sends them to it), `author-skills`, `free-play`, `structured-inquiry`, `experiment`, `one-home`, `specification`, `user-value`,
`worth-doing` (the Lead Coordinator's definition also sends them to it),
`ideas-into-plans`, `judge-plans`,
`update-bulk-download-schema`,
`update-upstream-api-spec` and `visual-verification`.

`visual-verification` was written for the front-end workspaces. That work
is paused and is to be picked up again, which is why the skill has not
been invoked.

Dependency: none at present.

## What may change

Whether operating procedure should stay in skill form is an open question in
`.agent/plans/delivery/skills-estate-organisation.plan.md`, which holds the
options and the evidence for each.
