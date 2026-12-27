# Graduate: steps 9 and 10, fitness pressure and the practice exchange

Part of [the `graduate` skill](../SKILL-CANONICAL.md). Read this at step 9, when a file is in the soft, hard or critical
zone, when fitness pressure remains after a layer is processed, or at closure; and at step 10, when the practice box
holds incoming files or Practice substance is to go out.

9. **Answer fitness pressure by its cause** (ADR-144). Run `pnpm practice:fitness`. It only reports, and exits 0
   whatever it finds. Never trim to answer a warning, and never withhold learning to avoid one.

   **Read a warning, or a remedy written in the file itself, as a sign of where to look,** and act on what you find there. A
   split strategy, a threshold or a TODO is such a remedy, and looks like a decision that somebody has taken. Look at who
   reads the file and what its size costs them, and assume neither that it should be split nor that it should not. Moving
   old notes out is a question of its own, asked after the new one is written: its rhythm is the human engineer's, or the
   point that this skill sets, and never relief from a warning.

   **The first answer is graduation upward, not compression** (PDR-046 §Move 3): what is ready for its durable home
   leaves the layer, from the lowest layer up. Refine, split or change a target only when nothing is left that is ready
   to graduate.

   | Zone | What it asks |
   | --- | --- |
   | `healthy` | Nothing |
   | `soft` | Think about it, now or at the next natural boundary. It never blocks |
   | `hard` | Preserve the learning first. Then remediate before closure, or open an explicit remediation lane |
   | `critical` | Stop routine work, open a remediation lane, and answer the three questions of ADR-144 §Loop Health in the consolidation output |

   For any file in `soft`, `hard` or `critical`:

   a. **Read the content,** and ask: does this knowledge belong here, or where would it have more impact? Ask it of
   every surface the pass touches, flagged or not. State what the read found: knowledge to move to where it fires;
   finished or already homed narrative, to be drained by the file's `overflow_disposition` (leave if live; else
   graduate, then archive, step 6b); or dense live content that earns its place. A verdict that rests only on size, role
   or a limit ("legit growth", "over the limit", "owner-routed") is forbidden.
   b. **Refine:** deduplicate, and remove what is proven to stand elsewhere.
   c. **Split by `split_strategy`** only a reference or documentation surface, where that is its right shape for the
   long term. A drainable buffer goes by its `drain_strategy`, item by item.
   d. **Target:** an agent may raise `fitness_line_target` a little, with the reason.
   e. **Limit:** only the user may raise `fitness_line_limit`, `fitness_char_limit` or `fitness_line_length`.

   **At closure** run `pnpm practice:fitness:strict-hard` and read its report, since it exits 0 either way. Give each
   hard or critical file a disposition: remediate now, or open a lane with acceptance criteria. Never undo knowledge
   that was rightly preserved. Only a change of the fitness system itself needs an ADR amendment.

10. **Manage the practice exchange.**

    **Incoming:** if `.agent/practice-core/incoming/` holds files, follow the integration flow in
    `.agent/practice-core/practice-lineage.md`.
    - Never call an incoming Practice "stale" because one file or section is older. It can be behind in one part and
      ahead in another: compare in both directions, file by file and section by section, the PDRs included.
    - Check the provenance chain in the frontmatter. Apply the bar: validated by real work, prevents recurring mistakes,
      stable. Put specific proposals to the user.
    - **Clear the box only after the integration is complete and the user has approved. Never on your own.**

    **Outgoing:** `.agent/practice-context/` is retired (PDR-007, PDR-024). Substance goes to its home by kind, as the
    [homing table](../../../../memory/operational/ephemeral-to-permanent-homing.md) says. Any file but the README in
    `.agent/practice-context/outgoing/` is homed the same way, or removed when it holds nothing useful.
