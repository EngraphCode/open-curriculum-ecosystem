# Claims and the passages they rest on

For an adjudicator's check before the strategic sketch
[`knowledge-reaches-its-home`](../../../plans/strategic/knowledge-reaches-its-home.plan.md) is
relied on. Each pair is a claim the sketch or its research pages make about this repository at
`58de9c2e6`, and the passage or command it rests on. Claims about the earlier checkout's private
material are paired where that material is kept, not here.

1. **Claim**: the 18 lessons of kind `pattern` in the lessons file name homes of 10 different
   kinds, or none; the 27 lessons' 29 home paths span 12 kinds; 18 are `partial` and 9 `unhomed`.
   **Rests on**: `.agent/memory/operational/local-state-lessons.json`, its `kind` and
   `home_today` fields, with each path's kind taken from its leading directory (rules, skills,
   patterns, PDRs, ADRs, the frictions register, reference, governance, operations, plans,
   reports, code).
2. **Claim**: 76 rules are `core` and 51 `situational`, of which ceremony 13, session 6, surface 23,
   tool 9. **Rests on**: the Classification and Trigger columns of `RULES_INDEX.md`, counted.
3. **Claim**: the 32 skills' canonical files carry `name`, `description` and `classification` in
   front matter, and two carry `metadata`; none carries a structured trigger. **Rests on**: the
   front matter keys of `.agent/skills/**/SKILL-CANONICAL.md`, counted.
4. **Claim**: all 246 live patterns carry `layer` and `category`; 209 carry `use_this_when`.
   **Rests on**: the front matter keys of `.agent/memory/active/patterns/*.md` (README and
   `archive/` excluded), counted.
5. **Claim**: the frictions register asks each entry for a target surface, and 169 of its 227
   entries carry one, as free text. **Rests on**: `.agent/memory/operational/frictions-register.md`,
   line 49 ("**Target surface**: agent-tools CLI / docs / rule / plan / ADR / PDR"), and the
   register split at each `### F-<number>` heading, counting the sections that hold a
   `**Target surface**` line.
6. **Claim**: `graduate` defines a home by the moment of reading. **Rests on**:
   `.agent/skills/knowledge/graduate/SKILL-CANONICAL.md`, lines 85 to 87: knowledge and
   understanding "exist where they do the most good — read at the moment they change a decision."
7. **Claim**: PDR-134 decides stratum by homing questions and puts addresses in front matter.
   **Rests on**: PDR-134 line 71 ("Every statement of knowledge belongs to exactly one stratum,
   decided by the homing questions in order") and line 106 ("Front matter carries assertions
   about the document — identity, type, lifecycle, and edges").
8. **Claim**: no ontology file is tracked in the repository. **Rests on**: `git ls-files` matching
   `.ttl`, `.owl`, `.shacl` or `.jsonld` returns nothing at `58de9c2e6`.
9. **Claim**: the destinations table, on no match, asks whether the content is useful enough to
   keep and says removal is valid, and sends non-trivial moves to the owner. **Rests on**:
   `.agent/memory/operational/ephemeral-to-permanent-homing.md`, lines 70 to 74 and line 104.
10. **Claim**: `one-home` puts a statement whose home cannot be named to the owner. **Rests on**:
    `.agent/skills/knowledge/one-home/SKILL-CANONICAL.md`, line 89.
11. **Claim**: PDR-130 requires each graduation to state a falsifier of the form "if X recurs".
    **Rests on**: PDR-130, lines 48 to 52.
12. **Claim**: PDR-119 is proposed. **Rests on**: PDR-119, line 7 ("**Status**: Proposed").
13. **Claim**: PDR-145 requires every schema and ontology to be structured data, and names the role
    and events ontologies as living under `.agent/`. **Rests on**: PDR-145, §Decision, items 1, 2
    and 4.
14. **Claim**: `planning-and-intent-estate` was ratified on 2026-07-31 and states that front matter
    carries addresses. **Rests on**: its front matter (`ratified_date: 2026-07-31`) and §The bet
    ("front matter carries addresses").
15. **Claim**: FRAME-1 is "The Practice as a self-improving knowledge loop". **Rests on**:
    `docs/strategy/stream-agentic-framework.md`, line 62.
16. **Claim**: the earlier 40-file read cost 21,085,499 tokens summed over 100 turns, and the
    calibration's phase A cost 420,686 for 283 candidates. **Rests on**: this repository's field
    notes, `.agent/memory/active/field-notes.md`, the entries of 2026-12-21 on the harness's token
    figure and on the 283 candidates.
