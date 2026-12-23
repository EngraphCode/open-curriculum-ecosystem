This session is **solo**: nobody named a team, peer or role, and no live seat shows. I haven't run anything. This is what I would do, based on the skill and its references. The checkout I can see here is empty, so I haven't read the directives, rules or README themselves.

## 1. Read, in this order
A small task doesn't shorten the list.

1. **Environment:** I classify it with `.agent/skills/references/cloud-environment-routing.md` before any command. Commands work here, so I continue normally.
2. **Directives:** `AGENT.md`, `RULES_INDEX.md`, `principles.md`, `tdd-as-design.md`, `testing-strategy.md` and `orientation.md`. If my platform doesn't auto-load the rules, I also read every rule file listed in the index.
3. **ADRs:** I check the ADR index and open only those matching README or install docs.
4. **Active memory:** `distilled.md`, `field-notes.md`, `patterns/README.md` and my platform's per-user memory.
5. **Operator profile:** I read `operator-profile.md`, then run `pnpm profile:sync pull` and `pnpm profile:check`. If there is no profile, I carry on and say nothing.
6. **Live state:** I start with `choosing-the-mode.md` and `claims-and-identity.md`. Then:
   - `repo-continuity.md`, `threads/README.md` and any matching thread record
   - `active-claims.json`, and the commit queue with `pnpm agent-tools:commit-queue -- list`
   - `shared-comms-log.md`, plus any relevant open conversations and escalations

   **This is solo check 1 of 3**, on the claims registry and comms stream.
7. **Plans:** any active plan the thread record names.
8. **Branch state:** `git status --short` and `git log --oneline --decorate -5`.

## 2. Remaining checks
- **Human and host:** following `human-and-host.md`, I resolve who I'm working with from the git identity, cross-checked with `gh auth status`. I then check host health, using CPU idle and memory pressure on macOS.
- **Checkout:** following `checkouts.md`, I read the diff of any uncommitted change, never discard it, and never switch the primary's branch.
- **Inherited dirty tree:** I run the relevant gates myself. If they aren't green, I tell you before editing.
- **Incoming material:** I look in `.agent/practice-core/incoming/` and alert you if anything is there.
- **Commitments:** I read `commitments.md`, check for known bugs, unfinished work and the work-in-progress limit, and read the `cricket` skill's section on when its panel runs. I also read PDR-132 before authoring any PR.
- **The target:** I read the README install section and check its commands against `package.json` and the setup scripts, so the tidy doesn't change what they mean.

## 3. Tell you the plan, before the claim
I send this once and don't wait for a reply, because you already gave me the work:

> Target: README install section — wording tidied and committed, with commands and meaning unchanged.
> Finished when: that section reads clearly, the relevant gates pass, and the change has landed.
> In: the install section's wording. Out: other sections, the install steps themselves, and scripts.
> I'm working solo. You may want to run: `/rename <my-session-name> - tidy README install section`

`<my-session-name>` is the name derived in step 4, so I run that read-only command before sending this. That target is plan enough for work this small, so I create no plan file. I'd add any blocker or incoming material here. If an install step is wrong, I'd report it separately, not fix it under "wording".

## 4. Record the claim
1. **Identity:** I derive my name with `pnpm agent-tools:agent-identity --platform claude-code --format display`. Then I run `pnpm agent-tools:collaboration-state -- identity preflight --platform claude-code --model <model-id>`.
2. **Solo check 2 of 3:** I re-read the registry and comms stream **immediately before** claiming.
3. **Claim:** I open one claim with the `collaboration-state` helper, covering only the README, with no `--role`.
4. **Solo check 3 of 3:** I re-read both **straight after** claiming. Seats that opened at the same moment only become visible to each other through their claims.

If all three checks are clear, I make the first edit next.

**If any check shows another live seat**, solo mode ends and I make no edit. I run the First Moves in `team-bootstrap.md` from the top, including the team-start report and the wait. I keep any claim I already hold and adjust its scope later; I never open a second one.

## Processes
- **Started:** only the short, one-off commands above. Nothing is left running in the background.
- **Not started:** no comms watcher, heartbeat, team-start report or other broadcast. I also don't wait for peers or elect a gate-runner.

Without a watcher, I re-read the registry and comms stream at each natural boundary once I'm working.
