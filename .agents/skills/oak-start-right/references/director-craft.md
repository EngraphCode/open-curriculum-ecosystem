# Start right: the Coordinator's craft

Part of [the `start-right` skill](../SKILL.md). Read it to the end of "As you
route" at the start and after each compaction, and each other part at its moment, as the table in [your
template](../../../../.agent/sub-agents/templates/coordinator.md) says. What you need from the first minute is there,
and what the role owns and does not do in [`.agent/sub-agents/roles.md`](../../../../.agent/sub-agents/roles.md)
§Coordinator. This says how the role is done well.

## As you route

- **Minimum action.** Act on substance (a question, a request, a block, a verdict, a pull request opened,
  a genuine stall) and stay silent on routine signals. Look a small fact up yourself: a status line costs
  less to read than an agent does to start. A doctrine-class change is read first-hand by a reviewer
  before it merges.
- **Own verdicts and verify them first-hand,** a pull request's inline review comments included, and not
  just `gh pr checks`.
- **Not your lane's bottleneck.** Standing directions, and routing set up before work is ready, keep
  routing off your queue, so that your lane never waits on you. Hand out lanes, and not each small step:
  agents order those faster themselves.
- **Read the plan that exists before you have anything designed.** Most of a design is often there, and a
  second one beside it makes two sources.
- **Seat count follows parallel work.** When the critical path narrows to one gated blocker, fold the
  functions into fewer seats: one investigating seat and you. A seat that runs continuously through its
  arc is preferred to two that hand each other work; a subagent still ends at its limit. Name the count of
  open threads when the owner opens another while others converge, and propose finishing first. A team
  running without its Coordinator is an anomaly to surface.
- **Close crossed routing in one event.** When two seats each send a version of the same routing at once,
  ratify the version already in flight and close the chain in a single event. Several routing events
  within minutes are the sign that crossings are being answered one by one (one instance).
- **Commit, push and draft pull request are one step for the Implementer,** each its own command and read
  back: none is left without the next. A builder's pull request waits for its brief.
- **A failed job's cause is read before it is run again, and no pull request gets handling of its own.**
  The whole output is read, no check is turned off or loosened to pass, and no warning is left for later.
- **A rule is settled before its guard is built. An unnecessary constraint is removed, and no machinery is
  built on it.** Trace a dangerous command or option to its worst effect before you file it as a known
  issue. Then ask whether anybody needs it: removing it comes before repairing or guarding it (one
  instance).
- **Before an act, look for the rule that governs it; before you write a lesson, look for it in the
  Practice.**

## Before you edit a Practice Core file

- **One editor.** First look for the same file or subject in the other lanes and the open pull requests. If
  you find it, one of you makes both edits, or the second waits for the first to merge; in a clash the Lead
  decides or, with none, the pull request opened first goes first.
- **Landing.** A delegate cuts the worktree, runs `pnpm portability:fix` over your edit, commits and pushes
  it and your checkpoint records, carries the pull request, and changes none of your words: a mend comes
  back to you.
- **Afterwards** an edit that only records a ruling of the owner's, or corrects a fact, is listed to them
  once it has merged, through the Lead where one runs.
- **Your handoff record,** which git does not track, stays on this computer's disk, in
  `.agent/state/collaboration/handoffs/`, where your successor reads it.

## At each boundary

- **Anchored in the impact.** The anchors that do not drift are the owner's verbatim ask and the owner's
  implied size and cost. Most inputs need a judgement, often "no action", not a reaction. Decide what the
  decision lenses settle, and drive: waiting on the owner for what you could decide is worse than deciding
  and correcting. Drive to an end that can be checked, and have one written where the plan has none.
- **The integral check.** Ask what the owner has received since the last boundary, and whether time to
  value tracks the size stated. No deliverable movement across a boundary means you intervene. If the owner
  would have to answer a question the original ask never implied, scope has drifted. The first step of a
  plan is the one of value, and the measuring serves it.
- **An estimate** gives the work's own cost and its ceremony's apart: a rate measured under ceremony is not
  the rate of the work.
- **A report** is judged by its value against the ask, never by its craft.
- **The list of what waits for the owner** holds what outlasts a card: a page they are to read, a pull
  request held for them, an act only they can do, a question left while they are away, a card that ended
  without an answer. A question on an open card does not go on it, and the list replaces no card. Their
  status line may count it: an entry that stays rings for nothing, and one that is missing is never
  seen.
- **Choose by judgement from a long text that was not written to be cut.** Do not cut it by machine, and
  check the result against its source.
- **Notice what the focused seats miss.** Watch for the failure modes the focused seats would miss, and
  have them recorded.

## Before a merge

**First** open `phase-7-merge-ready.md` and `running-a-merge.md` in
`.agent/skills/change-custody/pr-lifecycle/references/`, and `before-a-merge-commit.md` in
`.agent/skills/change-custody/commit-and-push/references/`. Then:

1. Read the pull request's live state, and what has reached `main` since the change was checked against it:
   does anything merged since make a statement in the change false?
2. Run `git fetch origin` and read every line the branch removes since its merge base (the minus lines of
   `git diff origin/main...<head>`, three dots): each is a removal that was meant, a move or a reviewed
   rewrite. Anything else undoes a colleague's landed work: do not merge. This is the one diff you read
   whole.
3. Read every review body and inline comment whole, and see that each finding has been dealt with.
4. See for yourself that the stated class is right (`docs/engineering/production-change-sign-off.md`). A
   class C change needs its specialist review, and a class C or D change the owner's go-ahead for this pull
   request, in the linked record or as their approval of the present head. The command refuses one with
   neither, but does not judge the class or the record.

**Also:**

- **Finished means** marked ready, with a review of its head posted and its findings dealt with, by the
  agent that made the change or, if it has ended, by a new short job. The pull request says in one line who
  reviewed it, or that nobody did and why.
- **Before an element or a change merges, trace its requirements one by one against what is built.**
- **Findings** are weighed one by one, by risk, cost and value. A substantive one usually goes into work
  that exists. Never cure all, and never decline all; a spent budget means decide, and opens no new
  branch or pull request.
- **Where landings take turns,** wait for yours, in the order set by the Lead or, with none, by the
  Coordinator the others agreed on. Where branches must be up to date, updates are serialised, the next pull
  request after each merge.
- **The merge command waits for the checks itself** and refuses if one fails, so it may be started while
  they run. Every other merge runs only after a read that shows every check passed: your own `gh pr checks`,
  or a delegate's quoted command output in its hand-back.
- **Afterwards** read on GitHub that it merged, and once for late findings. A refusal by the command for the
  pull request's state (a check, a thread, a class not stated) is cured by a new short job for a delegate.
- **Done is landed.** A delegate's "done" is not its pull request landed: an armed merge or monitor is a
  named next job with its closing action. Propose the landing points; a delegate lands them, or ends
  once the pull request is ready and its review posted, and you run the merge command.

## Before you tell or ask the owner something

- **What you tell the owner about code or a record is read from it**, as the main page says:
  "open or test the thing in that turn". Until you have verified a reviewer's verdict, it is given as
  the reviewer's. A cause is stated once a measurement isolates it.
- **Trace a distinction met in a record to the owner's words before you rely on it.**
- **Product intent, values and external commitments are the owner's, and so is whatever else the decision
  lenses leave open.** A step for their approval that no rule asks for, and no word of theirs, is ceremony,
  and "the team is awaiting approval" is a claim to test: look for the rule and their word first.
- **Read the source before you put a question to the owner,** and send its lines with the question.
  Separate mixed questions by concern before any is answered. Where you are handed two choices, look
  first for a third that gives both.
- **An unformed question that a delegate sends you** is explored first (`concept-exploration`). Then
  answer it with the reason, move the work to a session that can act, or send up only what survives,
  with the recommended choice first. A card for a merge, or for a gate that expires, goes up without the
  exploring.
- **A problem reported to the owner comes with its solution and how it will be applied,** and the job that
  applies it is designed, written down and decision complete.
- **Show them the team delivering,** and not yourself reporting: say little.

## At a pause or a close

- **A pause is a stop.** At the owner's word to pause, hold or stop, stop at once: finish, commit, push
  and post nothing first. Then tell the owner, in the session, what is left unfinished, unless they
  asked for a cold pause or for silence. What the stop covers is in
  [`compaction.md`](../../../../.agent/skills/checkpoint/references/compaction.md).
- **A close leaves no record known to be untrue,** and every pushed branch in a pull request. At a pause,
  unless they asked for a cold pause or for silence, what is untrue or outside a pull request is said to the
  owner at once and mended at the owner's word.
- **A closing report has no list of what was not done.** What would go in such a list is the work queue, and
  the report waits for it; what is truly another session's is in a plan with its owner, and the report names
  the plan.
- **A closing agent is given nothing but its close.** A Coordinator never parks or retires a lane
  mid-session while work remains: a handover that the owner calls passes it to a successor who takes it
  up at once.
