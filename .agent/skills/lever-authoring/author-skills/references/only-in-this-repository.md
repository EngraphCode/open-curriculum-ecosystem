# Only in this repository

This page holds for the Open Curriculum Ecosystem alone. The rest of the skill holds wherever the Practice is followed, and a repository that takes the skill over writes this page anew.

## Where things stand

| What | Where |
| --- | --- |
| A skill | `.agent/skills/<concern>/<name>/SKILL-CANONICAL.md`. The `SKILL.md` that the specification asks for is generated from it, with the prefix `oak-` before the name |
| The layout, the description and the limits | `.agent/skills/skill-canonical-template.md`. Start a new skill from it |
| What a name and a description must do | `.agent/rules/skill-naming-and-description-quality.md` |
| Which skills a session is sent to, and which it chooses | `.agent/skills/references/operating-procedure-skills.md`. Enter a new skill there |
| How the record of a skill's use is read | `.agent/skills/references/skill-use-evidence.md` |

## What a program refuses

The hooks and CI run these, and their messages give the numbers.

| Check | What it reads |
| --- | --- |
| `validate-skill-form`, in `pnpm repo-validators:check` | The specification's limits on the fields and our stricter ones, length, suite, a kept result, and how many skills there are. When the number is full, a new skill takes the place of one |
| `pnpm skills:check` | Whether the platform copies match the skill |
| `pnpm portability:check` | The classification, and the skill's pair of permissions in `.claude/settings.json` |
| `pnpm docs-validators:check` | Links, and the paths and scripts that the text cites |

No program reads whether the text is true, whether a reference that every use reads was counted towards the limits, or whether a guard has gone.

## Acts

- **Render** with `pnpm skills:generate` after every edit, and commit the platform copies with the skill. An edit made in a copy is lost at the next render.
- **A new skill's permissions are the human engineer's to give,** with his yes to the skill: an agent that writes them widens its own access.
- **The reader** is `docs-adr-expert`, beside those that `.agent/rules/invoke-code-experts.md` names.
- **Run the suite** with this command, first with `--runs 1`, and with `--runs 3` for the run that counts. A run is paid for, so `.agent/rules/fleet-design-review-before-expensive-fleets.md` governs it.

  ```bash
  pnpm agent-tools:skill-evals run --skill <the skill's folder> --host-skill oak-<name> \
    --suite cases --runs 1 --model <model> --judge-model <model> --max-cost-usd <limit>
  ```

- **Give the size of the list** when you add a skill: all names, descriptions and paths together, as `.agents/skills/` holds them, stay within 10,000 characters.
- **`start-right` may say to main sessions what binds them throughout.** Agents that somebody starts do not load it.

## What the runner cannot show

- **The agent under test reads files and says its next step, and does not act.**
- **It has the skill's own folder and no other page of the repository,** so a link out of the folder is dead there. A step that rests on such a page cannot be tested.
- **Its session is new and short.** Nothing is learned about one that goes on after its memory was cut short.

**Somebody reads whatever a tested agent wrote before it is committed:** this repository is public.
