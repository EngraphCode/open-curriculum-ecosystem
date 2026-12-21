**Proposal for working-notes.md. Nothing has been changed, and I haven't opened the repository.** I'm going on your description of the four entries, which I read whole. I haven't read the rule set, `repositories.json`, or any file that points to `working-notes.md`.

**Reader:** every agent, at the start of a session. That moment is wrong for most of this content. An agent needs a rule when it acts, not as a briefing up front, and a dated log is never what it needs at that point.

**Verdict by kind (4 entries, 4 different kinds):**

| # | Kind | Verdict |
|---|------|---------|
| 1 | A person's words with a reading attached | **Delete.** |
| 2 | Conduct written to cure one mistake, and a copy of an existing rule | **Delete.** |
| 3 | A copy of a limit that already has its home | **Delete.** |
| 4 | A decision about finished work | **Delete.** |

**Reasons:**

1. **The lead's quote of 3 March.** The lead said to stop asking before merging green pull requests. The note reads that as "every pull request merges when its checks pass, in every repository." That reading is a generalisation a session made. It replaces judgement with obedience, and it would override entry 3, since the payments repository is read only. The quotation goes. If the owner wants a standing merge rule, it should be written in the owner's own words and scoped, for example: "Merge a green pull request without asking, except in repositories marked read only." It belongs in the rule set, and it needs your decision (see the question below).
2. **The 5 March incident.** This is conduct written to cure one mistake. The rule set already says a result is read before the act that depends on it, so the failure was that the rule didn't fire. A second rule won't fix that. "A merge is its own command" is a narrower copy of that rule. Delete it and add nothing. Git holds the history.
3. **The payments repository.** `repositories.json` already says read only, and that entry is the right home for the limit, as data on that thing. The line here is a copy, so it goes. "A wrong change stops the service" is the reason, not something an agent has to act on. If the owner wants it kept, it could go in the payments entry in `repositories.json` as a short note field.
4. **The search rebuild decision.** This is a decision about one piece of work, and that work finished in April. It's history, and git holds it.

**Moves:** none are certain. The only candidate is a scoped merge rule from entry 1, pending your answer.

**Change once approved:**
- Delete `working-notes.md` whole.
- Mend every live file that points to it, including the entry file or session-start instructions that tell agents to read it, so each reads as though the file had never existed. Dated records keep their links, broken.
- Leave no pointer or tombstone where it was.
- Run the repository's checks.

**One question, with my advice:** should "merge green pull requests without asking" stand as a rule, and if so with what scope? My advice is yes, but only as a scoped rule in the rule set that excludes read-only repositories. That is your call, because only you know what the lead meant. If you say no, nothing is added.

**Still to verify before the change:**
- That the rule set's "read the result before the act" rule is worded the way you described.
- That the payments entry in `repositories.json` really says read only.
- Which files point at `working-notes.md`.
