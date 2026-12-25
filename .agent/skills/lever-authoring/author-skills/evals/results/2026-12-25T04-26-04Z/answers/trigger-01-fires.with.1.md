I haven't cut anything. `SKILL-CANONICAL.md` isn't in this checkout, and I have no edit tool in this session. I did find a rendered copy of the commit skill (`oak-commit/SKILL.md`) and worked out the cuts from that. Editing the copy wouldn't help, because the next render overwrites it.

Line numbers below refer to the rendered copy.

## Cut or shorten

| Lines | Change | Why |
|---|---|---|
| 8-9 | Remove the "Operating procedure" note | It doesn't help anyone make a commit |
| 13 | Remove "Create a well-formed… Always active" but keep the host classification | Repeats the description |
| 38-59 | Replace with the text below | Four steps for reading two files |
| 68, 69, 71, 74 | Remove the `type-empty`, `type-case`, `subject-empty` and `body-leading-blank` rows | Agents do this unprompted, and the checker catches slips |
| 99-101, 107 | Remove the quotation and dates but keep both rules | History |
| 116-118 | Remove "F-131" and the last sentence | History, and a recovery tip for something already forbidden |
| 122-128 | Remove the dated incident and the list of layered gates | History; "the chained commit sweeps the failed one's files" is reason enough |
| 135-137 | Remove the body advice except the 100-character wrap | "Not what it does" contradicts line 155, "says what the change does, all of it" |
| 142-151 | Merge into the text below | Two paragraphs give the same order of work |

**Replacement for 38-59:**
> Read the commitlint config and `.husky/commit-msg`. Every hook there must pass. If the config differs from the `@commitlint/config-conventional` defaults below, the config wins.

**Replacement for 142-151:**
> Write the message file in its own command, before `git add`: a refused `git add` aborts an `&&` chain and leaves the file unwritten. Gate the launch on the checker, not on the file existing: `pnpm agent-tools:check-commit-message -F <file> && …`

## Fix
Line 87 says what to read "before any `git commit --amend`", but line 186 forbids amending. Change line 87 to "when tempted to amend".

## Keep
These prevent real harm, even where they look obvious or repeat each other:
- the cadence gate
- staging by explicit path, and the `.env` and credentials skip
- one gated commit per invocation
- the breaking-change row
- all the Safety Rules, including both force-push lines

## Before merging
- **Check the source:** compare these cuts with the canonical file and the skill's `evals/README.md`, which I couldn't check.
- **Finish the change:** run `pnpm skills:generate`, test the skill, and have someone who didn't write the cuts review them.

`references/checks-and-hooks.md` has more to trim, especially the account of named agents at lines 145-163, but it's outside the file you named.

To have me apply this, start a session in the repository that holds `.agent/skills/`, with editing enabled.
