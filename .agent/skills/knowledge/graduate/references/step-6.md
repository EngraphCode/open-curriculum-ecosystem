# Graduate: step 6, rotating the field notes

Part of [the `graduate` skill](../SKILL-CANONICAL.md). Read this at step 6, when `.agent/memory/active/field-notes.md`
is past about 500 lines, before any of it is extracted, merged, archived or replaced; with [`buffers.md`](buffers.md).

6. **Rotate the field notes.** Not in the middle of a session, and not when they are under 400 lines.

   **Process first, archive last** (the owner's ruling). An archive is where material goes after full processing, never
   a place to tick a box. A rotation whose lessons were not consolidated goes to `.agent/memory/active/unconsolidated/`,
   and stays there until a pass processes it.

   a. **Extract** every entry that would change behaviour if read next session, from "Observations", "Patterns to
   Remember" (in older notes), "Mistakes Made", "Key Insight", "Lessons" and their like. "What Was Done" is history: do not
   distil it.

   b. **Decide** each by step 7b: it goes to its home, goes to the register, is dropped, or stays. Where it
   contradicts its home, investigate, and verify before you overwrite. The more recent finding usually wins.

   c. **Archive** the processed file as `.agent/memory/active/archive/field-notes-YYYY-MM-DD.md`, with a letter after
   the date for a second one that day. Never overwrite one.
   - Before the move, count by command the file's bullets and the verdict rows of your working table. Move only when the
     two agree. The comparison stays in the working table.
   - Another seat may have added a lesson since you read the file. Compare what you archive with what you read
     (`git log -p`, or a diff) before you say that everything is homed.
   - After it, `cmp` the archive with the file before the move, or its committed blob. Name that proof in the rotation
     record before the fresh file starts.

   d. **Start fresh:** a new `field-notes.md`, with a session heading that documents the rotation, and under it, word for
   word, each note that stays.
