---
name: oak-start-right
description: "Ground a session before it works: the reading order, the live state, then the case that applies. Use at every session start, solo or in a team, when a team re-grounds, and when resuming after a compaction or a handoff."
---

<!-- Generated from `.agent/skills/start-right/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Start Right

> **Operating procedure.** A session reaches this skill by instruction, not by choosing it
> from the listing. See `.agent/skills/references/operating-procedure-skills.md`.

## Applicability

- **Use when**: a session starts, solo or in a team; a team re-grounds or chooses temporary
  responsibilities; a session resumes after a compaction or a handoff; or a seat closes its
  team presence.
- **Right looks like**: the reading order below followed in full, the case chosen from the
  table, and the claim recorded only after the reads that case names.
- **Wrong looks like**: a smaller reading subset, a source claim opened before a team's
  start reports surface, a seat read as live from a heartbeat alone, or thorough grounding
  skipped because the task looked small.

## Working with the human engineer

1. **Do the work the human engineer gave you without asking again.** Method, order and detail are
   yours. Commit without asking, and report what you decided. A context reading, a lull or one
   finished step is no reason to stop.
2. **Before you ask them anything, look for their earlier answer in the records, then try the
   Decision Lenses in `principles.md`.** If the lenses settle it, act and tell the engineer, unless
   line 3 names it.
3. **Ask the engineer first** before anything that is both high-risk and unknown; deletes or
   publishes what cannot be got back; weakens a protection or changes permission settings; touches
   sign-in or privacy in the live apps; sets direction, priority or product scope; changes a rule of
   theirs; puts new wording before the public; or involves another person.
4. **Merge a green and clean pull request without waiting for them**, unless line 3 applies or they
   have held it. Clean means that every review comment is fixed or answered.
5. **Ask with the question tool**: they are not notified of a question written in a message. Ask for
   one decision, in plain words that stand alone, with your recommendation, the fact that decides it
   and anything they might object to.
6. **If they are away, raise no question card and run nothing that would prompt for permission**:
   either holds you until they are back. Record the question and send a push notification.
7. **While you wait for an answer, hold only the work that depends on it** and get on with the rest.
   Silence is not a yes, and neither is a deadline that passes.
8. **In a team with a coordinator, your questions go to the coordinator.** If the engineer directs
   you in your own session, follow them and tell the coordinator.
9. **When they write, answer them before you do anything else**, and put the answer first. A
   question from them is not an instruction or a permission.
10. **When they say stop, pause or hold, stop at once**: finish, commit, push and post nothing
    first. Only they lift it.
11. **Their permission covers the one act, pull request or session they named**, unless they say it
    is standing. A limit they set for one situation ends with that situation.
12. **No one else can give their permission**, and another agent's report of it is not enough. A
    refused command stays refused even if they agreed to the act: do not get the result another way,
    but give them the exact command.
13. **If they repeat themselves, you have not yet done what they asked.** Do all of it, as they said
    it, with no smaller version and no defence, and look for the same fault in the rest of your
    work.
14. **Record their words exactly, where the next agent will meet them; mark your reading as yours.**
    Never credit them with a rule, a reason or an approval that they did not give.
15. **Write each message to them as if it were the only one they will read.** Start with the result,
    in plain words. Tell them at once of a mistake of yours, or of a change to something they
    approved.

## Environment Classification

Before any command in this workflow, use the tri-state classification in
`.agent/skills/references/cloud-environment-routing.md`. When it selects ChatGPT Work,
that non-execution profile governs every command-bearing step below: retain all
reading and static inspection, but skip package, build, test, hook, identity and
repo-owned collaboration-CLI execution. Platform-native coordination remains
available. Detector error is a stop, not a fall-through.

## Where the rest is

The core holds what every start does. Each case and each step's detail is a reference file.
Read the one for the point you are at, in full, before acting at that point.

| Read | When |
| --- | --- |
| [`references/choosing-the-mode.md`](../../../.agent/skills/start-right/references/choosing-the-mode.md) | At step 4 of the reading order, with the claims reference, before recording a claim: the solo test and its three reads, what a solo seat does and does not do, and the two team modes |
| [`references/commitments.md`](../../../.agent/skills/start-right/references/commitments.md) | After the reading order, before the first edit: the landing target and finish condition, the `/rename` suggestion, the work shape, session priority and the guiding questions |
| [`references/operator-profile.md`](../../../.agent/skills/start-right/references/operator-profile.md) | At step 3 of the reading order, after the knowledge-loop surfaces: pulling, checking and reading the operator profile, and what its absence means |
| [`references/claims-and-identity.md`](../../../.agent/skills/start-right/references/claims-and-identity.md) | At step 4 of the reading order, before registering an identity, opening a claim or writing any collaboration state: reading the queue, registering active areas, deriving the identity and running the preflight |
| [`references/human-and-host.md`](../../../.agent/skills/start-right/references/human-and-host.md) | After step 6 of the reading order: resolving the collaborating human, and reading host health correctly for the platform |
| [`references/checkouts.md`](../../../.agent/skills/start-right/references/checkouts.md) | In the primary checkout at session open and after each merge; on finding an uncommitted change there; in a fresh worktree or clone before any gate: install and build, the pinned shellcheck, the browser binaries, and seeding the collaboration state |
| [`references/quality-gates.md`](../../../.agent/skills/start-right/references/quality-gates.md) | Before the first commit or push, and when a gate refuses: which hook runs which gate, the commands that cure a refusal, and the Practice health commands |
| [`references/regrounding.md`](../../../.agent/skills/start-right/references/regrounding.md) | When resuming after a compaction or a handoff, and when opened with `continue <thread>`: the two legs of regrounding, what a carried command shape is worth, and the continuation pointer contract |
| [`references/thorough.md`](../../../.agent/skills/start-right/references/thorough.md) | For high-risk, cross-workspace, architectural or planning-heavy work, after the reading order and before any team routing: the thorough sequence and the commitments it adds |
| [`references/work-host.md`](../../../.agent/skills/start-right/references/work-host.md) | When the environment classification selects ChatGPT Work: why that host runs no team session and what it does instead |
| [`references/team-bootstrap.md`](../../../.agent/skills/start-right/references/team-bootstrap.md) | When a team is expected or another live seat is observable, before any source claim: the ordered first moves, the team-start report, and the singleton-lane and cycle-overlap rules |
| [`references/two-seat-mode.md`](../../../.agent/skills/start-right/references/two-seat-mode.md) | When the team has exactly two active participants: what drops, what is kept and the state line |
| [`references/inherited-tree.md`](../../../.agent/skills/start-right/references/inherited-tree.md) | When any team-start report names a working tree that is not clean, or a solo seat inherits one: electing one gate-runner, running the gates, the gate-state report and acting on it |
| [`references/team-responsibilities.md`](../../../.agent/skills/start-right/references/team-responsibilities.md) | When a team chooses or changes who does what: the pressure, the team route and the session-local responsibilities |
| [`references/director-craft.md`](../../../.agent/skills/start-right/references/director-craft.md) | When you hold the Director role, before you route: its method |
| [`references/team-cadence.md`](../../../.agent/skills/start-right/references/team-cadence.md) | Once a team session is active, and whenever the work or the team's size changes: the trace to leave, the 120-second sweep and progress report, and dissolving a role |
| [`references/closeout.md`](../../../.agent/skills/start-right/references/closeout.md) | Before leaving a session, solo or in a team: who runs `checkpoint` and `graduate`, the final heartbeat, claim disposition and the team-member closeout |
| [`references/handoffs.md`](../../../.agent/skills/start-right/references/handoffs.md) | When the owner calls a handoff of in-flight work, or a coordinator or other singleton role changes hands: the five steps, and the two moments |

## Ground First (reading order)

Ground yourself before beginning work. Read in the order below; each
step leads to the surfaces the next step assumes.

Ground with the proper instruments. Dumping a corpus into context (whole
files, whole diffs) is unreadable at the altitude the work needs and forces
compaction. Use the operations your platform provides: a bounded read at an
offset, a content search, a file-pattern match, and a read-only explorer that
returns a conclusion rather than the corpus. Make the plan visible before the
first mutation. Edit files with the platform's native per-file editing
operation, and run one plain command per shell call, never a compound heredoc.

### 1. Durable directives

Read and internalise. **This foundation-directive reading is the
necessary precondition for Family-A Class A.1 (PDR-029 §Decision):
background grounding, not an installed tripwire layer; the installed
layer is the plan-body first-principles-check rule.**

1. @.agent/directives/AGENT.md — operational entry point and index
2. @RULES_INDEX.md — canonical list of always-applied `.agent/rules/*.md`
   files
3. @.agent/directives/principles.md — authoritative engineering principles
4. @.agent/directives/tdd-as-design.md — foundational TDD definition: a test
   describes a system state, product code is the path that guides the system
   into it
5. @.agent/directives/testing-strategy.md — test-type taxonomy and shape rules
6. @.agent/directives/orientation.md — layering contract and authority order

For Codex or any other platform that does not auto-load canonical
rules, read every canonical `.agent/rules/*.md` file listed in
`RULES_INDEX.md` before substantive work. Treat `RULES_INDEX.md` as the live
inventory rather than copying the rule list here.

### 2. ADRs for the workstream

Open any ADR whose slug matches your current workstream from
the host's ADR index (the decision-record directory under `docs/architecture/`); the
Cardinal Rule's records (ADR-029, ADR-030, ADR-031) apply to any work that touches a
generated type or schema.

### 3. Knowledge-loop surfaces (active memory)

- @.agent/memory/active/distilled.md — refined cross-session lessons
- @.agent/memory/active/field-notes.md — current session observations
- @.agent/memory/active/patterns/README.md — the pattern index (passive
  guidance needs an active layer to fire under context pressure; check it
  at tripwire-design time)
- Your own platform's per-user memory and session logs. Scan the
  surface for the platform you are running on:
  - Claude Code: `~/.claude/projects/<project>/memory/`
  - Codex: `~/.codex/memories/`, `~/.codex/history.jsonl`

### 4. Live state (operational memory) — authority order

Read in order; stop at whichever answers your next-step question:

1. @.agent/memory/operational/repo-continuity.md — canonical continuity contract
2. @.agent/memory/operational/threads/README.md — thread convention + identity discipline (PDR-027)
3. `.agent/memory/operational/threads/<slug>.next-session.md` — the thread record for any thread the session will touch (carries identity, next-session landing, _and lane state_)
4. `.agent/state/collaboration/active-claims.json` — active-claims
   registry (the advisory commit queue is machine-local per-intent
   state; read it with `pnpm agent-tools:commit-queue -- list`)
5. `.agent/state/collaboration/shared-comms-log.md` — generated recent
   free-form collaboration context
6. `.agent/state/collaboration/conversations/*.json` — open decision
   threads, sidebars, joint decisions, unresolved decision requests, and
   evidence obligations for the touched thread or area
7. `.agent/state/collaboration/escalations/*.json` — active owner-facing
   escalation cases for the touched thread or area

### 5. Active plans

Read the active plan(s) named in the thread's next-session record.

### 6. Live branch state

```bash
git status --short
git log --oneline --decorate -5
```

## Non-Negotiable Foundation

The foundation is the reading order above, read in full.

Before authoring any work-slicing, plan step, or PR, read
`PDR-132-changeset-health-round-budgets-bind-at-authoring-time.md`
(practice-core decision records): round budgets bind at authoring time.

If a session has a controller, they must not assign implementation work
to a specific agent until that agent has either reported their foundation complete or
named the blocker preventing completion.

## Apply and Report

Put re-grounding checkpoints in any plan that is not trivial, so the session re-reads the
foundation files and recommits to them.

## Practice Box

Check `.agent/practice-core/incoming/` for practice-core files. If
present, alert the user — incoming material may carry learnings from
another repo. Full integration happens during the `graduate` skill.

## Generated Files

When analysing generated files, always analyse the generator code that
produced them — the generator is the source of truth. Here that means the
Open Curriculum OpenAPI schema and `pnpm sdk-codegen`, which derives every
type and schema from it (the Cardinal Rule in `principles.md`).

## Failure Handling

If a team member cannot complete this foundation, stop that
agent's assignment and route the blocker through comms. If the controller and a
team member disagree about responsibility boundaries, open a focused sidebar or
decision thread rather than widening source ownership silently.
