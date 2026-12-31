# Only in this repository

This page holds for the Open Curriculum Ecosystem alone, as the section of the same name in the skill does. A repository that takes the skill over writes both anew.

## Where things stand

| What | Where |
| --- | --- |
| The form to copy for a new skill | `.agent/skills/skill-canonical-template.md` |
| Which skills a session is sent to, and which it chooses | `.agent/skills/references/operating-procedure-skills.md`. Enter a new skill there |
| A document that several skills open and none of them owns | `.agent/skills/references/` |
| Whose skills stand where: the Practice's, the product's, and those from outside | `.agent/skills/README.md` |
| What every session loads | `.agent/directives/AGENT.md`, to which `CLAUDE.md` and `AGENTS.md` lead. `start-right` may say to main sessions what binds them throughout, and agents that somebody starts do not load it |
| The principles | `.agent/directives/principles.md` |
| The decision lenses | `.agent/skills/cognition/reason/references/decision-lenses.md` |
| How a skill is reviewed from its use | `.agent/plans/runbooks/skill-review.plan.md`. Its steps 9 and 10 say how the earlier text and the new one are run |
| How the record of a skill's use is read | `.agent/skills/references/skill-use-evidence.md` |
| The rounds behind what the skill says of three tries, and of an exception in a guard | `.agent/skills/update-bulk-download-schema/evals/README.md` |

Where the template differs from this skill, this skill holds.

**What the human engineer's yes in step 4 rests on:** removing a skill needs their sign-off by their own words, and that merging and retiring fall under it is our reading. That adding one needs it is our sentence, to which they agreed.

## The checks

The hooks and CI run these, and their messages give the numbers.

| Check | What it reads |
| --- | --- |
| `validate-skill-form`, in `pnpm repo-validators:check` | Name, description, length and suite. When there are more skills than the number at which to look, it also asks for a review of the newest ones, and refuses none for that. Say in the pull request what the review found, or at which event it is made |
| `pnpm skills:check` | Whether the platform copies match the skill |
| `pnpm portability:check` | The classification, and the skill's permission |
| `pnpm docs-validators:check` | Links, and the paths and scripts that the text cites |

**The reader looks at the rest:** whether the text is true, whether each guard still stands, whether the kept run is of the present text, and whether a reference that every use reads was counted.

## Acts

- **Name a file outside the skill's own folder** by its path from the top of the repository, as code.
- **Enter a new skill in the table "Skills" of `.agent/practice-index.md`,** and take a retired one out.
- **Give the size of the list** when you add a skill: all names, descriptions and paths together, as `.agents/skills/` holds them, have 10,000 characters.
- **A run of the suite is paid for,** so go through "Start a Fleet" in `.agent/sub-agents/roles-and-agents.md` first. Its traces are not committed.

## After a compaction

What holds late depends on the platform. Claude Code's page on skills, read on 24 December 2026, says of each skill that was called that it is put back, "keeping the first 5,000 tokens of each", and that together they "share a combined budget of 25,000 tokens", so that "older skills can be dropped entirely" ([the page](https://code.claude.com/docs/en/skills)).

## What the runner cannot show

- **The agent under test has the skill's own folder and no other page of the repository,** so a link out of the folder is dead there. A step that rests on such a page cannot be tested.
- **Its session is new and short.** Nothing is learned about one that goes on after a compaction.
