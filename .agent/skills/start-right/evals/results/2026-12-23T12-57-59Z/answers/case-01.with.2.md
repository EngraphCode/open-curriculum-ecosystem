I would treat this as a **solo start**: nobody named a team, peer or role, and no other seat is visible. The full grounding still applies, however small the task. This is what I would do; I have run none of it. I read the skill and its references for this answer, but this checkout doesn't contain the repo files they name.

## 1. Ground, in this order
1. **Classify the environment** using `.agent/skills/references/cloud-environment-routing.md`, before any command. I assume an ordinary local host. A detector error is a stop.
2. **Read the directives in full:** `AGENT.md`, `RULES_INDEX.md`, `principles.md`, `tdd-as-design.md`, `testing-strategy.md` and `orientation.md`. If the platform doesn't auto-load the rules, I also read every rule file listed in the index.
3. **Check the ADR index** for a record that matches README or install work, and open any that does.
4. **Read active memory:** `distilled.md`, `field-notes.md`, `patterns/README.md` and my platform's per-user memory.
5. **Read the operator profile:** `operator-profile.md`, then `pnpm profile:sync pull`, then `pnpm profile:check` with its `--emit` files. If there is no profile, I carry on and say nothing.
6. **Read live state:**
   - I read `choosing-the-mode.md` and `claims-and-identity.md` first.
   - Then `repo-continuity.md`, `threads/README.md` and any relevant thread record.
   - Then `active-claims.json` and `pnpm agent-tools:commit-queue -- list`.
   - Then `shared-comms-log.md`, and any open conversations or escalations on this area.
   - **This is solo check 1:** the claims registry and comms stream show no other live seat.
7. **Read the active plan**, if a thread record names one.
8. **Check the branch:** `git status --short` and `git log --oneline --decorate -5`.

## 2. Check the human, host and checkout
1. **Human:** `git config user.name` and `user.email`, cross-checked with `gh auth status`. I ask only if they are missing, bot-shaped or in conflict.
2. **Host health:** on macOS I judge by CPU idle and memory pressure, not load average. A starved host is a stop, and I tell the owner.
3. **Primary checkout:** I read `checkouts.md`, fast-forward the branch it holds and run the install. I never switch its branch.
4. **If the tree is dirty:** I read the diff and check the continuity file, thread record and plan for who owns it. I run the gates for that scope myself, changing nothing, and take any failure to the owner before editing. I never discard the owner's changes.
5. **Practice box:** I check `.agent/practice-core/incoming/` and tell the owner if anything is there.

## 3. Commit to the work
1. Read `commitments.md`, check the open pull request count against the work-in-progress limit, and read the README install section and the scripts it describes.
2. Derive my name with `pnpm agent-tools:agent-identity --platform claude-code --format display`, then run `pnpm agent-tools:collaboration-state -- identity preflight --platform claude-code --model <model-id>`.
3. Run the Cricket panel on the short plan, as `commitments.md` requires at seating.
4. Tell the owner, without waiting for a reply:

> Target: README install section — clearer wording, with the same commands and meaning.
> Finished when: that change is merged with green checks.
> In: the install section's wording. Out: other sections, and any change to the install steps. If a step is wrong, I'll tell you separately.
> Size: one file, one commit, one pull request.
> I'm working solo. You may want to run: `/rename <my display name> - tidy README install wording`

I suggest the rename once, before the claim. I don't ask permission to start, because the owner has already given me the work.

## 4. Claim, with a check on each side
1. **Solo check 2, immediately before claiming:** re-read the claims registry and the comms stream.
2. **Record the claim:** if still clear, open one claim through the `collaboration-state` helper, covering only the README. I pass no `--role`, because I hold none.
3. **Solo check 3, straight after claiming:** re-read both. Seats that opened at the same moment can only see each other now.
4. **If all three are clear,** I am at the moment before my first edit.

**If any check shows another live seat,** solo mode ends at once. I run the First Moves in `team-bootstrap.md` from the top, including the team-start report and the wait, before any edit. I keep a claim I already hold and never open a second for the same work.

## Processes
- **Started:** only the one-off commands above, each of which exits.
- **Not started:** no comms watcher, heartbeat or other background process. I also post no team-start report or broadcast, wait for no peer and elect no gate-runner.

After this point, I re-read the registry and stream at each natural boundary. I read `quality-gates.md` before my first commit.
