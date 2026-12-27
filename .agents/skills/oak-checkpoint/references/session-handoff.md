# Session handoff

A file with no folder is in `.agent/memory/operational/`.

## Session Shape Check

You close alone unless the owner, `start-right` or live comms gave you a team duty; old claims or other agents nearby do not. **With one, or where `.agent/state/collaboration/` holds an open conversation or escalation of yours, read [`in-a-team.md`](in-a-team.md) now.** Before you hand over unfinished work, read `start-right`'s `writing-a-handoff-what-every-handoff-says.md`.

## Steps

1. **Record the outcome** against the landing target (PDR-026):

   > Landed: `<outcome>` — `<merge commit, test or artefact>`
   >
   > Not landed: `<attempted>` — `<what prevented>` — `<what is next>`

   An open pull request is not landed. "What prevented" is a real limit or trade-off, with evidence and how to check it. Carry it into `Next safe step`.
2. **Refresh `repo-continuity.md`,** in the fields of `.agent/directives/continuity-practice.md`: only what is live now. Commit continuity files alone, as `chore(continuity)`, staged by path: a broad add takes in a peer's work. Push once a merge and at the end, not for each event: every push can draw another round of review.
3. **Refresh each touched thread's record** as `threads/README.md` says. Before you write the next session an instruction, search the rules and skills for its subject.
4. **Promote short-lived signals** worth keeping to the thread record or the field notes.
5. **Update each plan** whose status or next step changed. **If you touched a plan's body or finished one, read [`a-plan-touched.md`](a-plan-touched.md).**
6. **Capture.** "Nothing" is an answer only after you looked. Never shorten a lesson to fit a limit.
   - **6a. Surprises and corrections** go to the field notes, with what would change the next session from three places git does not hold. Change none; say `not present` if one is missing:
     - messages by and to you, in `.agent/state/collaboration/comms/`;
     - the platform's plans, such as `~/.claude/plans/`;
     - your platform's memory: `~/.claude/projects/<project>/memory/`, or `~/.codex/`. What others can use never stays only there. Change only your own entries there: another session's entry is never rewritten.
   - **6a.1. A settled lesson** goes into the skill, role, check or code open when it matters, never a new rule; one with no home yet, into the field notes, with its source.
   - **6a.2. Facts you verified** go where the next agent reads: the plan or thread record. Take first what subagents verified, whose context is gone; then failed approaches, and what outlives its cause.
   - **6b. ADR and PDR candidates** go to `pending-graduations.md`, in its schema. **6b.1. An open question** that shapes later work, is not urgent and is in no plan or decision record goes to `open-questions.md`.
   - **6c. Experience is voluntary,** since pressure distorts it. If something shifted and you want to, write an experience file, `<date>-<slug>.md`, framed as feels right to you. It is kept where [the letter](formation-letter.md) is, and never in this repository. The letter is a separate act.
   - **6d. Entry points hold this, and nothing else.** `CLAUDE.md` and `AGENTS.md` hold, in the same words, the welcome, the line to `AGENT.md`, the ten points with the line that opens them, the human engineer's stop, and the text on field notes and private things. Leave all of these in place: the human engineer agreed to them. Nothing is added to them without the human engineer's yes. `AGENTS.md` also holds `## Code review` and the generated `CODEX_TEAM_ALERT_BOOTSTRAP` block, which its own check judges. `.github/copilot-instructions.md` holds a heading, the line to `AGENT.md` and `## Code review`. `skills.md` and its like hold a heading and a line to `AGENT.md`. Home anything else by `ephemeral-to-permanent-homing.md` before you remove it.
   - **6e. Check and scan.**
     - **6e.1. Check each claim** at its source as you write it: ids, lines, versions, checks.
     - **6e.2. Scan for loss yourself:** "If this context ceased now, what would be lost?" Look for decisions, reasons, rejected options. Never hand this to another agent: it can check only what is written. Write each finding in the field notes at once, never only in chat or in a batch at the end. Fence stale text a fresh reader would misread. Before you hand over, stop a subagent that still runs, verify its work and land it.
7. **Refresh the registers.**
   - **7a.** In `pending-graduations.md`, mark `due` what this session triggered; remove what you homed and verified.
   - **7b.** For each thread the work is on, set `last_session` to today on your row, or add it, by `threads/README.md`; then its line in `repo-continuity.md`. Work with no thread writes no row.
   - **7c. Hard gate.** <a id="hard-gate"></a> Then take the threads from `repo-continuity.md` §Active threads, not from memory, and open each touched record. Do not go on until your row shows today's date.
8. **Close your claims** in the primary checkout's `.agent/state/collaboration/active-claims.json`: `pnpm agent-tools:collaboration-state -- claims close --active <absolute path> --claim-id <id> --summary <evidence> --platform <platform> --model <model>`. Keep only that of an open pull request another session has taken on. If you had none, say so.
9. **Run the consolidation gate,** `graduate`'s trigger checklist. Write `due` or `not due`, with the reason, as `Deep consolidation status` in `repo-continuity.md`.
10. **`graduate` runs now** if due and it fits this close, or if you are a Coordinator. Then mark it `completed`.
11. **Read the checks** in the hooks' output and on the pull request. Never run them by hand beside those.
    - **Green:** all have ended, with no error or warning.
    - **Pending:** one still runs. Never call it green. You may close if you name it and who reads it.
    - **Not pushed:** not green. Push first.
    - **Red,** or a push refused: no close, whoever caused it. Cure it, or give the owner the evidence and stop.

    **11b. Before a handover,** an agent who has not read the page writes questions from the transcript, and a fresh one answers from what a new session gets. Search too for live texts your changes made untrue. Mend both.
12. **Start no review and no git act** beyond these steps.
