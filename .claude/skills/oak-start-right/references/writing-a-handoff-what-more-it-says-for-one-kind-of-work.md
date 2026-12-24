# Writing a handoff: what more it says for one kind of work

Read this before you hand unfinished work or a role to another agent. The other parts: [what every handoff says](writing-a-handoff-what-every-handoff-says.md), [passing it over](writing-a-handoff-passing-it-over.md), [passing over a claim, a role or a shared worktree](writing-a-handoff-passing-over-a-claim-a-role-or-a-shared-worktree.md).

An item marked "once" rests on one source: weigh it as an observation.

## Uncommitted work, or a merge not finished

- For uncommitted work, state the branch, the pushed head, the exact number of modified and new files, what is staged, what each file is, which checks passed and which remain, and tell the receiver to recount at pickup. If told to stop, do not revert the edits: say why they are uncommitted and which documents still disagree with them, and include the diff.
- Name every untracked file or directory you leave, with its owner, and say that it is intended. Mentioned only by implication, it may be taken for an orphan and tidied away. Commit and push the rest of every worktree.
- For a merge resolved but not committed, record what is staged, what was verified, and what was left unstaged on purpose, such as the owner's own edits. Document how to finish, but leave the choice to commit or unwind to the receiver or the owner, above all if the owner refused the commit. (once, 2026-07)
- A session's scratch folder does not pass to its successor. Commit the inputs and record how to regenerate each preview or intermediate file, so that the successor need not hunt for the originals. Where finished work is only in scratch, move it to the branch before you hand over; if you cannot, give its full path and say that it may be gone.

## A branch or a pull request

- Transferring custody passes on the duty to understand and decide. It neither asks for nor authorises deletion, merging, retention or a rewrite of history: say so. Name the exact branch, commit, evidence, remaining acceptance, receiving owner and pickup point. A closed session does not resume the work without explicit new ownership.
- When you hand over a pull request, quote the owner's instruction, and say what the change is, why it has its shape, what was run and not run, its state and what is left. Say which reviews you have not read, promise not to touch it again, and ask for confirmation. (once, 2026-11)
- A finished branch that waits on another pull request is pushed before you stand down. Record that it has no pull request only for that agreed interval, say what has not happened yet (base sync, CI, review), and claim no integration. (once, 2026-09)
- If hooks were skipped on a push with the owner's authorisation, say so: CI is then the only gate that has checked the work. (once, 2026-09)
- For a branch whose tests are not all green, state exactly how many fail and which, so that any other failure is new information. Record the exact artefact directory of the first real failing run.
- Word a record that lands with or after a merge so that it is true once the merge has happened. Notes that say adoption is pending become false when it completes: name that correction as the successor's first documentation task.
- When you leave parallel unpushed lanes, show that they touch no common file and merge clean in simulation, and measure the intended result on the simulated merge. They can then be pushed in either order. (once, 2026-10)

## Reviews

- A required review that was dispatched but died before a verdict is handed over as not obtained, never as done. Keep the exact dispatch prompt in the record, so that the successor can run it again as its first act and absorb the verdict before writing code.
- Hand over reviewers' output word for word, not as a summary. Give adjudicated findings as a complete work list with file and line, not to be argued again, so that the next seat can apply them in one push and reply to each thread with its disposition. Carry declined findings with the evidence for declining, marked as not to be reopened. If only some are cured, declare the rest open.
- When you hand a lane back for adjudication, the record also holds the raw review findings and your own assessment. The merge then waits on the receiver's judgement, not on your assessment alone. (once, 2026-07)

## A plan

- Correct a plan known to be wrong before a new agent lands work against it, and have the agent read the corrected plan before its first landing. (once, 2026-07)
- Copy a finished plan into the repository, then commit and push it: a plan left in the harness or the chat is invisible to the session that will implement it. Include the mechanism, exact files, tests, gate steps, command sequence, proofs and what is out of scope. List the assumptions it rests on, each with a check the implementer can run, and order the work so that a part needing no decision from the owner can go first.
- List the findings that live outside the commits, such as small risks, and an order between plans that no edge states. A committed plan looks complete without them, so nobody would know to ask. (once, 2026-06)
- When the direction itself is under review, hand over the framing as well as the state. For each assumption and framing choice say who made it, what it rests on, and which question or fact would overturn it. Keep the operational resume beside it.
- Split content by audience. A public plan holds mechanism only; dates, versions, deployment addresses and the ratification record go on the linked ticket (on the Engraph fork, where [`ticket-management`](../../../../.agent/skills/planning/ticket-management/SKILL-CANONICAL.md#no-tickets-on-the-engraph-fork) says); branch, worktree and uncommitted state go on the thread record. (once, 2026-09)

## A long run, or research

- For a long batch run, give the exact next item, anything in flight or degraded, the current form of the instrument and any back-fill still owed, and whatever exists only in your context. (once, 2026-06)
- For work that runs over several sessions, write the finish condition in executable terms, beside the value being created and the current blockers. A later session must be able to decide from files, gate states and test results whether the work is done. Phases give sequence, not completion. Each leftover item is done now, placed in a plan, or not done, with the reason. (once, 2026-05)
- Keep evidence and decisions apart. Say when reports are evidence only and nothing has been ruled, put the next step in a README beside them, and name any input not confirmed final. Say when a proposed procedure rests on one observation, or when the work it describes has not been run.
- The owner's ruling (2026-06-13): when handing over unfinished research, conserve the insight but do not narrow the conclusions early. Findings stay provisional evidence and are not graduated to doctrine; only lessons about the process may be distilled at that point. (once, 2026-06)
- If the evidence for the work holds private data that may not be published, keep custody of it, never publish it, and tell the successor of the prohibition so that it is not pushed by accident. (once, 2026-10)

## Another machine, or a cloud session

- For another machine, another account or a cloud session, find a safe stopping point, stop locally, put all relevant state in the repository and push unfinished evidence to a named branch. List what the next session will lack, and tell it to check before its first write: the bot's private key (without which it cannot push, open or merge as the bot), untracked configuration, private memory, and skills or repositories it is not given, with what stands in for them. Quote in tracked files the owner's standing words and every ruling the work relies on. Give the state of each leftover branch, and each open question with a recommendation.
- A cloud or fresh session starts on the main branch and takes an older handoff there for the newest. Before the handover is complete, fold the coordination branch, or put a pointer on main, or tell the owner to start the next session in the coordination worktree; then check what main's own continuity file points to. Work that is only on a branch is not yet preserved, so say which commits still have to land.

## A coordinating role

- For a coordinating role, give the required reading, standing rulings and their homes, guiding plans, open items with their owners, items waiting on the owner, duties, and the exact steps to take over. Keep this as a dated, tracked journal entry of the tenure.
- Keep one pick-up page, linked from the first line of the plans index: where things stand, the next actions in order, how to run and check helpers, how a change is made, what must never be written in tracked files, how the owner wants to be worked with, and everything known but not done. (once, 2026-11)
- Transfer a duty to remind the owner explicitly, with its trigger. A good trigger needs both no movement on the item and the owner's absence: never chase while they are present and working. (once, 2026-07)
- If a discussion is still open when the seat changes hands, let the handover go first, and write the open questions and unsettled wording into the record, marked as open. Mark an open conversation with the owner as a conversation, not a task, so that the successor does not rush to close it. For a lead role, put in the reading order first the letter that conveys the character of the work, then the factual state, then that conversation.
- Do not say that a fleet's work is done while live lanes remain. List each live lane, and check how fresh it is before routing anything to it. (once, 2026-07)
- Sort leftover curation items by the kind of work each needs, not by topic. Those that change directives need a fresh session and can be cleared together in one short tranche. (once, 2026-08)
