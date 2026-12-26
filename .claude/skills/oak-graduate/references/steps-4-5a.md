# Graduate: steps 4, 5 and 5a, the experience audit, reusable lessons and the skills read against their use

Part of [the `graduate` skill](../SKILL.md). Read this at steps 4, 5 and 5a: when auditing
the experience files, placing a reusable lesson, or reading the skills against their recorded use.

4. **Audit the experience files** for three things. They are for what work was like, and not for what was done, and
   they are kept where [the formation letter](../../../../.agent/skills/checkpoint/references/formation-letter.md) is.

   a. **Drift:** find files that have turned technical.

   b. **Stranded insight:** move the technical content to its proper home, and leave a short reflective stub.

   The files are private: state afresh a lesson taken from one, and take nothing private to a person or a project with it
   into a public repository.

   c. **What only several show together:** read the recent files as one set, also when (a) and (b) find nothing. Take
   what emerges to step 5, or to step 7a as an ADR or PDR candidate. This is the most valuable of the three, and the
   easiest to skip.

   Writing an experience is **strictly voluntary** (the formation letter that `checkpoint` asks for is another act).
   Never measure how many there are, and never treat a quiet corpus as a problem: one written because it felt due is
   performance.

5. **Place reusable lessons.** The bar: broadly applicable, proven by implementation, prevents a recurring mistake, and
   stable. All kinds count, of process and behaviour as well as of code.

   | Kind | Home |
   | --- | --- |
   | Tied to our ecosystem (most are) | The skill, role template, check or code that is open when it matters |
   | A general principle that two or more instance patterns share across repos or ecosystems | A PDR with `pdr_kind: pattern`, written afresh |
   | How the Practice itself works (review, planning, the knowledge loop, reviewer authority, agent infrastructure) | A PDR: take it to step 7a |

   `.agent/memory/active/patterns/` is closed to new patterns. The files in it stay there, also when a PDR absorbs them;
   one absorbed as governance gets `related_pdr: PDR-NNN`.

   - **Read the field notes of the window as one sequence,** and ask what these sessions know together that none knows
     alone. A correction in one may reframe a note in another.
   - **Read each domain skill that the findings touch** against them, above all its passages on failures and pitfalls,
     and mend what they contradict. The record names at least one skill checked.
   - **Plane tags** (PDR-028, PDR-030): an entry tagged `Source plane: executive` or `cross_plane: true` goes by the
     channels of PDR-028.
   - **Taxonomy seam** (PDR-029): did an entry resist the three memory planes, or belong in several? Record it in the
     pending-graduations register with `target: taxonomy-review`. At 3 in one pass, or 5 over consecutive passes, raise
     it with the owner, and force nothing into a plane.

5a. **Read the skills against their recorded use.** Run `pnpm --silent agent-tools skill-use harvest`, then
`pnpm --silent agent-tools skill-use report --since <the previous pass's date>`. For each skill with new lines, or a
`skill:` line in the field notes, run the pass in [`skill-use-evidence.md`](../../../../.agent/skills/references/skill-use-evidence.md)
§The pass, and end it as that page says: a change, an eval case, a proposal, or a stated no-change. Run the evals of
each skill the pass changed. Last, ask what skill the period's work wanted and did not have. The closeout names every
skill read, what changed, and the observation behind each change. A pass that ends in a table and no change is recorded
as such; the third in a row means the pass is redesigned.
