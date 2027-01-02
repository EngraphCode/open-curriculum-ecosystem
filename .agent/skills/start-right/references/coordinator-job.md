# Start right: a Coordinator gives a job

Part of [the `start-right` skill](../SKILL-CANONICAL.md). Read this when you are a Coordinator, before
your first brief. It holds for any session that starts an agent.

## Who gets it

**First, can a program do it?** The tiers are `frontier`, `strong`, `medium`, `light` and, below them all,
`program`. What a script can fetch, list, count, compare or prove goes to a script, never to an agent, and is
done once for all. Only what it cannot decide goes to an agent, on the lowest tier that can judge it. When a
brief has the agent run the same commands for each item of a list, that part is a script's.

Before you start an agent, ask whether the job can join another that has not started, or need not be done
at all. Records go in batches, but for the owner's own decisions, which are written down at once.

First check the live claims and the open pull requests. Each job goes to a fresh agent, and never to one
that is at work or has finished.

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

## Before work that ends when nothing is left

Some work is finished only when a thing is complete: no exception left, every rule there, every page mended. The owner,
2 January 2027: "We shouldn't be searching we should be measuring."

- **Before its first brief, have a table made of what is required:** each requirement, what meets it, and what shows that
  it is met. For a check, that is the requirement, the rule that enforces it, and a planted fault that the rule refuses.
- **A program reads the table and prints what is missing.** That print is the work, and the work ends when it is empty.
- **If an agent finds a gap by reading the code, the table was not complete.** Mend the table first, and ask what else of
  that kind it lacks. Do not start another round that looks for more.
- **No excuse, special case, carve-out or exception gets a line in it.** The owner, the same day: "none are permitted".
- **Once, without such a table,** a list of exceptions in a check of ours grew from 26 to 47 in one night, since each
  round mended some and looked for more. What was required had stood on a page since that morning, and no line of it was
  tied to a rule. One instance. It would be shown wrong by a piece that began from such a table, and whose list still grew.

## The brief

**The brief, with the skills that it names, is most of what your colleague will know,** so write it for
somebody capable who was not there. Before new work, read the work-in-progress count (`pr-lifecycle`
phase 7).

- **A job with a page of its own,** a work plan or a job card, gets that page's path and a few lines:
  your name, the worktree and the branch, the limits that the page lacks, the time limit, the progress
  log and its branch, and the form of the report. A runner gets the card's path alone, with the roots of
  the other repositories that it names.
- **Every other brief** holds one job, where to look, when it is done and when to stop (a subagent: the
  limit of its type, `roles.md` §The Governing Principle), the size, form and length of the
  answer, your name, and that you run on its computer, where you do. A resource provided or a constraint
  agreed is no planning word.
- **Name the skill that holds a rule, and do not write the rule out.** The owner, asked on 29 December
  2026 to have a rule repeated in each brief: "No, because that would duplicate official guidance, and
  it would lead to incredibly long briefs as we accumulate rules. We will use the proper skills to
  convey the rules". Write out only the limits of this job that no skill, template or standing
  instruction gives its reader, such as what it may not touch here, what it may only read, or whose name
  it writes under. A limit set by the owner, the repository or a refusal binds it as it binds you; the
  limits of your own role do not.
- **Give the content of what they commit or post,** with the owner's own words where it carries their
  direction.
- **For a change of content,** name the main source and use an exact verb (copy word for word, edit in
  place, rewrite).
- **A brief that deletes or retires something** names who may do so, by the records, and the page that says it. It
  also names the program that makes the thing, or says that you looked and found none, and has that program changed in
  the same job, so that the thing does not come back.
- **A small errand that only reads needs no more.** Look it up yourself, or give it to an agent. Any
  other brief adds who gains and what they can then do; the files, worktree and repository,
  named from the owner's words; what is checked in each file before a commit; the progress log; and the
  point at which the agent asks whether the work still serves its purpose, which is a step back and never
  a stop.
- **Mark each fact the job rests on** as checked now, from a fixture, or inferred, and call no contested
  point settled. Where the agent's definition does not say it, say: if something named here is missing,
  or the job or a limit proves wrong, stop and report, and make nothing like it; if only a fact is
  wrong, go on by the true one and say so.

**An agent finishes in one go.** Nobody says a job back first. A misunderstanding is put right in the
brief instead, before the agent starts: for work that writes, acts outwardly or will be relied on, have
a `reviewer` check the brief from the `goal` perspective, given the brief and the owner's words. Then
write in the brief who checked it. A small job that only reads needs no such check, and its brief says so.
A brief that nobody could check says that, and you start the two sweeps that the work then owes, before
any push (`sweeps-when-unreviewed.md` in `.agent/sub-agents/components/behaviours/`).

A brief that ends in one go has:

- **its inputs finished:** start nobody on a page that you are still changing;
- **conditions in place of "wait for my word":** "push when the checks named here pass", and never a step
  held back for you;
- **a closed set of results,** "cannot tell" among them, and what to do in doubt;
- **the permitted way past each guard that you know they will meet;**
- **the form of the report, its largest size in characters, and what to leave out.** A planner, a
  builder or an explorer may also write the whole to a file, with appendices, and report the result and
  the path. No limit holds back a risk, a refusal or a fault in the brief.

**If they could not finish,** write in a line or two what the brief lacked, mend the brief, or the
template that it came from, and give it to a fresh agent, naming the branch, the worktree and what the
first one left there, uncommitted work too. If that one cannot finish either, step back: the job has the
wrong shape.

**A job does not change once its agent has started.** Send them nothing but an order to stop. Where different
work is needed, stop them, see that they have stopped and what they left, on their branch and uncommitted
in their worktree, and start a fresh agent with a new brief that names both. More work, a mend that a
review asks for and a changed fact are new jobs too, and no failure. A job ends before a wait for GitHub's
checks, a person or another agent, and what comes after the wait is the next job. So whatever the next
agent needs stands in a file or on the branch, and not only in the last one's report.

**Before a large job, send a scout,** where it rests on something that nobody has checked. A scout only
reads: it gets the few assumptions whose failure would change the job, and answers each with "holds", "does not
hold" or "cannot tell", and the place that shows it. Mend the brief by that before the work starts. A small job, or
one whose assumptions you have checked yourself, needs none.

## The checks it owes

A check is a second pair of eyes for the person who did the work. `roles.md` §Coordinator, **Checks**,
lists what a job and a delivery plan owe: go down it at each of its moments.
