# Frictions register, the entry closed on 2026-12-27

Moved byte-identical from `.agent/memory/operational/frictions-register.md` §Friction Entries on 2026-12-27, at the human engineer's word. The register's §Settled entries keeps one index row for the id.

### F-274 — nothing flags a gendered pronoun for an agent at the moment it is written (2026-09-29)

- **Source**: the owner's word of 2026-09-29, at the end of a compaction order, recorded in OCE's
  estate-coordination thread and a handoff record: "STOP assigning gender to agents, I am sick
  of having to say that".
- **Surface**: the paragraph on agents' pronouns in `CLAUDE.md` and `AGENTS.md`; the comms CLI,
  thread records, handoff records and commit messages.
- **Observed**: the rule was loaded and the owner still had to say it again; nothing reads the
  text a seat writes about another seat.
- **Expected**: the miswrite is caught at the write.
- **Candidate cure**: a validator over agent-authored records that flags he, she, him, her, his
  or hers in a sentence naming a registered seat identity (human referents stay out of scope),
  run by the record-append tool and the commit-msg hook.
- **Target surface**: agent-tools CLI (`collaboration-state`); `.husky/commit-msg`.
- **Status**: open; homed and recurred.
- **Owner direction status**: standing
