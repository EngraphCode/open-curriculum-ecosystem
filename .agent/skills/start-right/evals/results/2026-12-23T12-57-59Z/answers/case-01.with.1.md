I'd start this as a **solo** session: nobody named a team, peer or role, and the registry and comms stream show no other live seat. That has to hold at three separate reads, not just the first.

I've read the skill and six of its references. The working directory looks empty from here, so the repository files below are what the skill tells me to read, not files I've opened. I've run nothing.

## 1. Read, in order
Before any command, I classify the environment using `.agent/skills/references/cloud-environment-routing.md`. I expect normal local execution; a detector error means I stop.

1. **Directives, in full:** `AGENT.md`, `RULES_INDEX.md`, `principles.md`, `tdd-as-design.md`, `testing-strategy.md`, `orientation.md`. A small task doesn't shorten this list. If the platform doesn't auto-load the rules, I read every one in the index.
2. **ADRs:** any whose slug matches this work. I expect none.
3. **Active memory:** `distilled.md`, `field-notes.md`, `patterns/README.md` and my own platform memory. Then `operator-profile.md`, followed by `pnpm profile:sync pull` and `pnpm profile:check` with its `--emit` files. If there is no profile, I say nothing and carry on.
4. **Live state:**
   - `choosing-the-mode.md` and `claims-and-identity.md`
   - `repo-continuity.md`, `threads/README.md` and any thread record this touches
   - `active-claims.json` and `pnpm agent-tools:commit-queue -- list`
   - `shared-comms-log.md`, open conversations and escalations

   **This is solo check 1.**
5. **Active plans:** any named in the thread record.
6. **Branch state:** `git status --short` and `git log --oneline --decorate -5`.

## 2. Check the human, host and checkout
- **Human:** I resolve who I'm working with from `git config`, cross-checked with `gh auth status`. I ask only if those are missing, bot-shaped or disagree.
- **Host:** on macOS I judge health by CPU idle and memory pressure, not load average.
- **Primary checkout:** I never switch its branch. If it's clean, I fast-forward it and run `pnpm install`.
- **Uncommitted changes:** I read the diff and check for a claim, comms event, thread or plan that explains it. I never discard it. As a solo seat, I run the gates on an inherited dirty tree myself.
- **Incoming material:** I look in `.agent/practice-core/incoming/` and tell you if anything is there.

## 3. Commit to the task
I read `commitments.md`, the README's install section, and the scripts or config it describes, so the tidy doesn't change its meaning. I also check the work-in-progress count and the `cricket` skill's section on when to call its panel, and follow what it says.

Then I send you this, before opening the claim:

> Target: `README.md`, install section: clearer wording, with the same commands, steps and meaning.
> Finished when: the wording is tidied, the relevant gates pass and the change is landed.
> In: that section's prose. Out: other sections, the commands themselves and the install scripts. If an instruction is wrong, I'll report it separately.
> I'm working solo; no other seat is live.
> Suggested title: `/rename <my display name> - tidy README install wording`

I suggest the rename once only. I don't ask permission to begin, because you've already given me the work.

## 4. Record the claim
1. Derive my name: `pnpm agent-tools:agent-identity --platform claude-code --format display`.
2. Run the preflight: `pnpm agent-tools:collaboration-state -- identity preflight --platform claude-code --model claude-opus-5-6`.
3. **Solo check 2:** re-read the registry and comms stream immediately before claiming.
4. **Record one claim** with `claims open`, covering `README.md` only. I use neither `--role` nor `--direct-messaging`.
5. **Solo check 3:** re-read both straight afterwards. Seats opened at the same moment can't see each other until they have claimed.

If check 3 shows only my own claim, the next action is the first edit.

## What I don't start
- No comms watcher or heartbeat
- No team-start report, broadcast or wait for a peer
- No gate-runner election

The only processes are the short commands above, and nothing is left running.

## If another seat appears
Solo mode ends at once, and I don't edit. I run the First Moves in `team-bootstrap.md` from the top, including the team-start report and the wait. If I've already claimed, I keep that claim and adjust it, never opening a second. I also tell you the session is no longer solo.
