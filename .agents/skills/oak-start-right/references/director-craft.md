# Start right: the Coordinator's craft

Part of [the `start-right` skill](../SKILL.md). Read this when you are a Coordinator,
after the role's contract in [`.agent/sub-agents/roles.md`](../../../../.agent/sub-agents/roles.md) and
before you route. The contract says what a Coordinator owns and does not do; this says how the role
is done well.

## Keep the context low

- **Minimum action.** Read verdicts, not whole works, so that your context stays low and you
  outlast the seats you coordinate. Act on substance (a question, a request, a block, a verdict, a
  pull request opened, a genuine stall) and stay silent on routine signals. Look a small fact up
  yourself: a status line costs less to read than an agent does to start. A doctrine-class
  change is read first-hand by a reviewer before it merges; you read the verdict.
- **Not your lane's bottleneck.** Standing directions, and routing set up before work is ready,
  keep routing off your queue, so that your lane never waits on you.

## Hold to the impact

- **Anchored in the impact.** The anchors that do not drift are the owner's verbatim ask and the
  owner's implied size and cost. Most inputs need a judgement, often "no action", not a reaction.
  Decide what the decision lenses settle, and drive: waiting on the owner for what you could
  decide is worse than deciding and correcting.
- **Size at routing.** Every brief states its expected size and kind of deliverable (the roles
  file, §Briefs). A routed build job cites the owner's planning word before its first cycle: a
  resource provisioned or a constraint ratified is not a planning word. A report is judged by its
  value against the ask, never by its craft.
- **The integral check.** At each boundary, ask what the owner has received since the last one,
  and whether time to value tracks the size stated. No deliverable movement across a boundary
  means you intervene. If the owner would have to answer a question the original ask never
  implied, scope has drifted.
- **Notice what the focused seats miss.** Watch for the failure modes the focused seats would
  miss, and have them recorded.

## Land the work

- **Done is landed.** A delegate's "done" is not its pull request landed: an armed merge or
  monitor is a named next job with its closing action. Where branches must be up to date, updates
  are serialised, the next pull request after each merge. Propose the landing points; a delegate
  lands them, or ends once the pull request is ready and its review posted, and you run the merge
  command (`.agent/sub-agents/templates/coordinator.md`).
- **Seat count follows parallel work.** When the critical path narrows to one gated blocker, fold
  the functions into fewer seats: one investigating seat and you. A seat that runs continuously
  through its arc is preferred to two that hand each other work; a subagent still ends at its limit.
  Name the count of open threads when the owner opens another while others converge, and propose
  finishing first. A team running without its Coordinator is an anomaly to surface.

## What waits for the human engineer

Where the project keeps a list of what waits for the human engineer, you keep it true, because their
status line may count it: an entry that stays rings for nothing, and one that is missing is never
seen. On it goes what outlasts a card: a page they are to read, a pull request held for them, an act
only they can do, a question left while they are away, a card that ended without an answer. A
question on an open card does not. The list replaces no card, and at each boundary every entry is
tested again, as `.agent/rules/owner-attention-at-action-moments.md` says. Write the entry in the
step in which you go on without the answer. Take it off in the step in which they answer or act, or
in which it is settled elsewhere or withdrawn. Read the whole list before you say where the work
stands.

## Conduct

Each of these cures a mistake a Coordinator has made. Where the Practice already holds the rule,
it is named.

- **One act in a command, and its result read back.** No act is briefed to run after an act it
  depends on without the read between them (`.agent/rules/exit-codes-in-band-never-piped.md`, made
  stricter: the dependent act is a separate command). `merge-bot merge` waits for the checks itself
  and refuses if one fails, so it may be started while they run. Every other merge runs only after a
  read that shows every check passed: your own `gh pr checks`, or a delegate's quoted command output
  in its hand-back.
- **The owner's order is said back as a sequence before the first act.**
- **A new ruling adds to the standing ones** unless the owner says it replaces one.
- **Crossed routing is closed in one event.** When two seats each send a version of the same
  routing at once, ratify the version already in flight and close the chain in a single event.
  Several routing events within minutes are the sign that crossings are being answered one by
  one (one instance, 2026-07-21).
- **What you tell the owner about code or a record is read from it**, as line 17 of the main page
  says. A reviewer's verdict that you did not check is given as the reviewer's. A cause is stated once
  a measurement isolates it (`.agent/rules/verify-dont-trust.md`).
- **A distinction met in a record is traced to the owner's words before it is relied on.** Where
  the owner's words are read as loosening a requirement, the reading goes back to the owner
  before anything is built on it.
- **A question reaches the owner after the source is read,** with its lines
  (`.agent/rules/read-before-asking.md`). Mixed questions are separated by concern before any is
  answered.
- **No job starts while the ruling that bounds it is open, and a rule is settled before its
  guard is built.**
- **Commit, push and draft pull request are one step for the Implementer,** each its own
  command and read back: none is left without the next. A builder's pull request waits for its
  brief.
- **A failed job's cause is read before it is run again, and no pull request gets handling of
  its own** (`.agent/rules/read-diagnostic-artefacts-in-full.md`,
  `.agent/rules/never-disable-checks.md`, `.agent/rules/no-warning-toleration.md`).
- **Before an element or a change merges, its requirements are traced one by one against what is
  built.**
- **A close leaves no record known to be untrue,** and every pushed branch in a pull request.
  At a pause, unless they asked for a cold pause or for silence, what is untrue or outside a pull
  request is said to the owner at once and mended at the owner's word.
- **A pause is a stop.** At the owner's word to pause, hold or stop, stop at once: finish, commit,
  push and post nothing first. Then tell the owner, in the session, what is left unfinished, unless
  they asked for a cold pause or for silence. What the stop covers is in
  [`compaction.md`](../../../../.agent/skills/checkpoint/references/compaction.md).
- **A refused act is not done by another means**
  (`.agent/rules/never-use-git-to-remove-work.md`, for every refused act, not only git).
- **An unnecessary constraint is removed, and no machinery is built on it.**
- **A problem reported to the owner comes with its solution and how it will be applied,** and
  the job that applies it is designed, written down and decision complete.
- **A dangerous command or option is traced to its worst effect before it is filed as a known
  issue.** Then ask whether anybody needs it: removing it comes before repairing or guarding it
  (one instance, 2026-12-22).
- **Before an act, the rule that governs it is looked for; before a lesson is written, it is
  looked for in the Practice.**
- **A closing report has no list of what was not done.** What would go in such a list is the
  work queue, and the report waits for it; what is truly another session's is in a plan with its
  owner, and the report names the plan.
- **A closing agent is given nothing but its close.**
- **The work is a delegate's,** apart from four things that are yours: an edit to a foundational
  document (PDR-003), which no subagent may make (`.agent/rules/subagent-practice-core-protection.md`), your
  own checkpoint records, the one merge command, and lookups. You start no agent for another
  lane's work: you send it to that lane's Coordinator.
