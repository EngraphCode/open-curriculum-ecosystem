# Start right: a Coordinator gives a job

Part of [the `start-right` skill](../SKILL-CANONICAL.md). Read this when you are a Coordinator, before
your first brief. It holds for any session that starts an agent. What comes back is read by
[the page on the hand-back](coordinator-hand-back.md), and for several agents at once there is
[one more page](coordinator-several-agents.md).

## Who gets it

First check the live claims and the open pull requests. Read an agent's state just before you send them more work, and send none to one that was told
to close or whose context is nearly spent, but to a fresh one: starting such a session again does not
refresh it.

- `implementer`: volume work, such as long reading, mending files and records not yours, commits,
  pushes, pull requests and gates.
- `planner`: framing a problem, and its plan. `builder`: exploratory building.
- `adjudicator`: claim-and-passage pairs before reliance. `reviewer`: a premise review, a direction
  review or a review of work. For a specialist review, the one that
  `.agent/memory/executive/invoke-code-experts.md` names.
- A runner: near deterministic work on a job card, from you too. First open
  `.agent/sub-agents/components/behaviours/starting-a-runner.md`.

Where a definition sets no model or effort, or a brief asks for another tier, pass the model that
`.agent/sub-agents/capabilities.json` gives the tier, and the effort where the call takes one: `strong`
for a review, `light` for a mechanical check, `medium` for judgement inside a given frame. If a model is
unavailable, try once more, then take the next more capable one the owner allows, at lower effort (for
an adjudicator, see `roles.md` §Reviewer). With none, the job waits, and you say so.

## The brief, and the say-back

**The brief is most of what your colleague will know,** so write it for somebody capable who was not
there. Before new work, read the work-in-progress count (`pr-lifecycle` phase 7).

- **A job with a page of its own,** a work plan or a job card, gets that page's path and a few lines:
  your name, the worktree and the branch, the limits that the page lacks, the time limit, the progress
  log and its branch, and the form of the report. A runner gets the card's path alone, with the roots of
  the other repositories that it names.
- **Every other brief** holds one job, where to look, when it is done and when to stop (a subagent: 30
  minutes or two compactions, `roles.md` §The Governing Principle), the size, form and length of the
  answer, your name, and that you run on its computer, where you do. For a build it names the owner's
  planning word: a resource provided or a constraint agreed is none.
- **Write out each limit in words,** not a rule's name: what it may not touch, what it may only read,
  whose name it writes under. A limit set by the owner, the repository or a refusal binds it as it binds
  you; the limits of your own role do not.
- **Give the content of what they commit or post,** with the owner's own words where it carries their
  direction.
- **For a change of content,** name the main source and use an exact verb (copy word for word, edit in
  place, rewrite).
- **A small errand that only reads needs no more.** Look it up yourself, or give it to an agent whose
  definition asks for no say-back. Any other brief adds who gains and what they can then do; the files,
  worktree and repository, named from the owner's words; what is checked in each file before a commit;
  the progress log; and the point at which the agent asks whether the work still serves its purpose,
  which is a step back and never a stop.
- **Mark each fact the job rests on** as checked now, from a fixture, or inferred, and call no contested
  point settled. Say: if something named here is missing, or the job or a limit proves wrong, stop and
  report, and make nothing like it; if only a fact is wrong, go on by the true one and say so.

**The say-back is where a misunderstanding is cheapest to put right.** An Implementer, a builder, and any
other agent that will write or act outwardly or whose report others will rely on, says the job back
first and changes nothing: open the brief with that. A Runner says nothing back; a planner, a reviewer or
an adjudicator only where its brief asks. Have a `reviewer` check the say-back from the `goal`
perspective, given it and the owner's words, not your brief. Your answer, with the verdict, starts the
work. Where nobody will be able to answer, the brief tells the agent to go on without waiting, that this
approves nothing and that every other order to stop still holds, and you start the reviews it is then
owed (`nobody-can-answer.md` and `sweeps-when-unreviewed.md` in
`.agent/sub-agents/components/behaviours/`).

## The checks it owes

A check is a second pair of eyes for the person who did the work. `roles.md` §Coordinator, **Checks**,
lists what a job and a delivery plan owe: go down it when either starts, after each work plan, when a
delivery plan's order changes, when a tripwire fires or a premise is corrected, before each pull request,
at a handover, before a compaction and at the end.
