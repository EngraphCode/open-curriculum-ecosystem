---
fitness_line_target: 220
fitness_line_limit: 300
fitness_char_limit: 18000
fitness_line_length: 100
drain_strategy: "Extract settled entries to permanent docs, PDRs, rules, or archived field notes"
merge_class: append-only-narrative
fitness_content_role: drainable-buffer
---

# Field Notes

Current-session observations, and those of earlier sessions that still wait for their home.
Archived rotations sit under `archive/`; those written before 2026-12-02 are named
`napkin-<date>.md`.

Append below. Rotate when over ~500 lines (`graduate`
step 6): extract every behaviour-changing entry, graduate it to a permanent home, verify the
home, then archive and start fresh with what has no home yet. Rotation is the preservation
step AFTER processing — never a fitness-relief move or a queue (owner correction, 2026-07-06).
Author entries so that they carry their authority honestly: observations get past tense, a named instance, and scope/expiry in the same
sentence; only owner-ratified doctrine gets the imperative. On this shared surface, edit by
exact-match anchor or append-only — never rewrite from a positional marker (truncate-race,
2026-07-28).

## Field notes rotated (2026-12-24, Gust seeks Pinnacle, 28a511)

Rotated as the dedicated consolidation that the human engineer agreed to on 2026-12-08. The
window is the rotation record of 2026-11-29 and every entry from 2026-11-30 to 2026-12-24, as
committed at `743642bc9`. Each statement went to one of three places, under its own entry's heading:

- `archive/field-notes-2026-12-24.md`: what has a home, is finished, was seen once, or is a
  judgement of a skill's use. A pass over a skill reads those judgements there: search it for the
  skill's name. A page that cites an entry of that window by its date is answered there first.
- This page, word for word: what still waits for a home, a decision or a mend. The line "Waits for"
  under an entry's heading says for what. A statement leaves this page once that has landed.
- `unconsolidated/field-notes-2026-12-24-held.md`: what waits for the human engineer's own review
  of the Capability Foundations.

A note on this page is an observation and starts no work by itself. The line "Waits for" names
where its cure belongs. The page stays over its limit until those homes stand, and its length
alone is no reason to rotate it again before then.

Method: every statement was read and given an ending by one reader and tried by a second, before
the move. Proof: a program read the ranges of lines back from the three files, joined them in the
order of the outgoing file, and compared the bytes with the committed file: they are the same. A
heading or a list's lead-in that is repeated so that an entry can be read, and the lines "Waits
for", are additions and no part of that proof.

## 2026-11-30 — Leopard seeks Whisper (89d5c1): the consolidation findings node

_Waits for:_ the command guard's false refusals (friction F-315);
`agent-tools/src/core/tracked-file-scan.ts` to name a pending deletion (friction F-316).

- **The worktree guard read a search pattern as a command**: a `grep` whose pattern was the
  bare word for shell evaluation was refused as "runs a string through eval". The same search
  through the file-reading tool passed. Scope: a session resident in a worktree, this day.
- **A validator read a deleted file from the index**: with a tracked file removed from the
  tree and the removal not staged, `validate-no-machine-local-paths` failed with "cannot read
  tracked file". Staging the removal cured it (the September patch, pull request 1118).

## 2026-12-03 — Jackal seeks Dreamscape (3c800c): folding Parallax into one skill

_Waits for:_ the skill `commit`, on a scripted rename; the skills `graduate` and `commit`, on
checking a retired text and on staging; the empty template fields of the skill
`structured-inquiry` to be defined or dropped; `documentation-hygiene`, on searching for an old
name; the should-not-load cases of the skill `under-the-hood`.

- **Tool facts met this session.** commitlint read a commit-body line starting `word:` as a
  footer and refused the commit (twice). The worktree guard refused compound commands that
  name git (loops, command substitution, a heredoc beside git); plain separate commands or a
  script file passed. A clean `git status` hid stale tracked adapter files after a move;
  `git ls-files` showed them. A bulk rename script left "the the", wrong capitals and stale
  clauses; every changed line was then read. Both merge-door monitors outlived the compaction
  of 2026-12-03; the watcher and heartbeat were absent when read, their end time unknown.
- **Lessons the seat recorded earlier in the session, as it recorded them** (instances in
  the two comms events): a search for an old name ignores case; a "covered by its successor"
  table is checked criterion by criterion; a fleet estimate uses measured per-leg figures;
  an eval file holds every check its recorded scores count; a hand grade is not a
  same-grader baseline; a trigger suite is the wrong test for an operating-procedure skill;
  `cd` and stdin-reading commands stay out of compound commands; staging is confirmed before
  a commit.
- **Three single-stage runs did their stage alone** (2026-12-03, after the freeze lifted;
  fresh subagents given an audit, an experiment design and a framing request, about 115,000
  to 160,000 tokens each). Each read the body and its stage's files and ran no orchestrator
  step, so the body was left as it was. They found two leftovers of the fold that no link
  check or test had: plan templates still wrote mode `direct`, and validator commands did
  not say they run from the skill root. They also named gaps in the method's own text
  (disposition values undefined, templates without slots the stages require, no rule for
  which experiment stage to enter), which are the owner's research and were not changed.
- **A rename by exact phrases missed what a reviewer caught.** The rename's first pass
  replaced the forms a search had listed. It left the generator's test fixtures (found by a
  second search that ignored case) and took the method's name out of the listing altogether,
  which a reviewer found: after a rename, ask what cue each trigger case relied on.

- **Loss scan and metaloss at the 2026-12-03 checkpoint.**
  - Promises: the four proposals put to the owner are three to do and one withdrawn. The
    `under-the-hood` check was offered and not run. "Small prose changes go together, and a
    record is written only if it changes what a later session does" stands. The method fixes
    were not started.

## 2026-12-04 — Jackal seeks Dreamscape (3c800c): skills learn from their own use

_Waits for:_ an eval case or a change of text for the skill `proportionality`; the human
engineer's word on two composed skills.

### Skill use

- `skill:proportionality` changed: stopped the owed list of file moves and validator work;
  it also over-corrected, calling the description work ceremony until the listing-budget
  evidence reversed that.
- `skill-candidate:` step-back review. One name for the stack the owner types to ask
  whether the work is worth doing (25 of 26 messages naming `proportionality`,
  `user-value` or `free-play` named three or more skills). The owner has ruled it a
  draft, with evals and proof before acceptance.
- `skill-candidate:` prepare for compaction or handoff. Asked for seven times on six
  days in near-identical words. Same ruling.

## 2026-12-04 — Jackal seeks Dreamscape (3c800c): adapters carry the text; platforms narrowed

_Waits for:_ the skill `pr-lifecycle`, on when a merged tool takes effect; the skill `commit`, on
a scripted change; `.agent/skills/skill-canonical-template.md`, on rows that send a reader to a
reference; a clear message for an unsupported Node version (ADR-015);
`docs/engineering/production-change-sign-off.md`, on a runtime's major version; the human
engineer's word on `.agent/plans/plan-node-schema.md`; a trial of whether a session's start now
receives the continuity index whole; the human engineer's reading of the review of the skill
`plan`.

- **The change a session ships is not the change that session runs.** Pull request 1189 made
  skill adapters carry the full text, and this session went on receiving pointers to its end:
  Claude Code loads skills from the primary checkout, which stood on an older main. Shipping
  the change and observing it are two acts; the second was not done before the checkpoint.

### 2026-12-06 — Crucible rides Firelight (9f2382), skills lane, the third pull request

- A rename sweep's exclude list missed the root `CHANGELOG.md` (the pattern covered nested
  ones only) and rewrote a release record. Caught by reading the changed-file list, cured
  by writing the file back from HEAD. Read the list of files a sweep touched before
  anything else.
- A duty read at every start (keep the primary checkout current) moved into a reference
  whose "when" only a reader who already knew the duty would match. The routing table's
  "when" has to be written for the reader who does not know what the file holds.
- **Nothing here enforced the Node version locally before 1199**: `pnpm install
  --frozen-lockfile` passed under Node 26.14.0 with every manifest at `24.x`. The `engines`
  field is read by Vercel and by the cloud setup scripts, which take its first number.
- **A production runtime major was decided in the session, with no ticket** (1199). The
  sign-off rubric's class D asks for a ticket first. The owner chose to widen the deployed
  app's manifest by question prompt after reading that production would move to Node 26; the
  description records that. candidate: the rubric names dependencies and rewrites and says
  nothing of the runtime's own major.

### Using the plan skill, for its review with the owner (2026-12-08)

- **The schema that requires ratification is itself marked "Status: sketch"**, dated
  2026-07-22.

### 2026-12-08 — Crucible rides Firelight (9f2382): the session's close

- **The owner asked whether it would be wise to bring the continuity index inside its limit
  before the skill change.** My answer was yes: the skill change would otherwise carry an
  interim clause. He agreed, and the plan now puts a dedicated consolidation pass first.
- **The review of the `plan` skill with the owner did not happen.** He asked for it after the
  plan and then closed the session. The observations for it are in the entry above this one.

## 2026-12-09 — Lichen spins Canopy (157846): the review of the `plan` skill, the owner absent

_Waits for:_ the skill `pr-lifecycle`, on watching a pull request (pull request 723); the command
guard's false refusals (friction F-315); friction F-318, on an outstanding review request.

- **A wait at the merge door ran as a background shell, against the Monitor rule.** The
  seat started `merge-bot merge` with its poll loop in the background and read the pull
  request by a one-off script. The owner, 2026-12-09: "please always, ALWAYS use a proper
  monitor for watching PRs, not an arbitrary shell script". `use-monitor-for-event-driven-wake`
  already says so, and `pr-lifecycle` phase 5 gives the shape. The wait is the compound
  watch under a Monitor; the merge is one call made when that watch reads green and clean.

### 2026-12-10, later: the `plan` skill's eval run (Lichen spins Canopy, 157846)

- **A word in a shell command can trip the worktree guard.** In a session resident in a
  worktree, a `grep` whose pattern held the word for the eval tool was refused as a command
  that "runs a string through eval". A pattern with one letter in brackets passed.
  Practice-tool feedback for the isolation guard: it matches the word, not the shell builtin.

#### After pull request 1222 merged

- **The watch and the state tool disagreed on whether a review was owed.** The watch
  script showed one review request outstanding on the final head throughout; `pr state`
  called the reviewer's leg unowed on that tip and reported settle-ready. Practice-tool
  feedback for `pr state`: an outstanding request for the head is not read as owed.

## 2026-12-11 — Lichen spins Canopy (157846): a deferral to an undefined session

_Waits for:_ the skill `checkpoint`, on the three ends of work that is left; a plan that bounds
the skill work, named in the thread `skills-estate-organisation`.

### Mistakes Made

- **The owner's correction, 2026-12-11:** "It's not ever okay to create a bucket of later,
  and that's exactly what deferring to an undefined, unscheduled "improvement session" is",
  and "ALL work must be bounded, the skill work in general is not currently bounded."
- **What this seat did.** From 2026-12-05 to 2026-12-10 it sent items to "the improvement
  session" (the owner's phrase of 2026-12-04 and 2026-12-05) though that session had no
  plan, no date and no bound, and it reported those deferrals to the owner as decisions.
  Its pull requests 1210, 1221, 1222 and 1223 were each bounded; the lane never was.
- **Behaviour change.** An item a seat carries ends in one of three states: done; declined,
  with the reason; or placed in a named plan node with a position and an exit condition. A
  session with no plan node is not a destination. The handoff of 2026-12-11 at the top of
  `threads/skills-estate-organisation.next-session.md` holds the owner's seven points and
  the evidence for deciding the single plan with him.

## 2026-12-11 — Ganymede mends Ether (e8dd43): a stage 0 rework, the smoke ruling, a tidy

_Waits for:_ the skill `plan`, on the check that would refuse a change;
`agent-tools/src/skill-use/skill-population.ts` to count reads by a relative path; a decision on
work that leaves its worktree.

### Mistakes Made

- **A family-conformance refusal cost a pre-push run.** `validate-family-conformance` refused
  1228's first push after 241 s: `check` must run the family gate leg between its head and
  tail. Running that validator before pushing would have saved the round.

### The coordinator seat, Sequoia wakes Topsoil (aeb9d3), in its words

- **Skill use, the session's second part, judged:**
  - The report (`skill-use report --session aeb9d339`) shows `text not read` for five skills the
    owner named. `metacognition` and `reason` were applied from familiarity, not read: a miss.
    `free-play` and `concept-exploration` were read in full by shell after a `cd` into
    `.agent/skills/cognition/`, with relative paths, and `plan` was read before the compaction.
    Practice-tool feedback: the harvest counts no shell read made by a relative path.

### Ganymede mends Ether (e8dd43), closing, 2026-12-11

- **A plain `cd` in a compound command moved the session out of its worktree, the sixth time.**
  The owner: "worktrees should work", and routing writes through another seat is "a hack
  workaround". Git isolation and `EnterWorktree` both refused the OCE worktrees until the
  session moved back into its own worktree. Another repository is reached only in a
  `( cd … && … )` subshell. A guard that refuses a plain `cd` is a possible solution, to explore
  with care.

## 2026-12-12 — Buzzard spins Headwind (ad1d80): a coordinator's close, written by an implementer

_Waits for:_ the skill `start-right`, on the identity of a forked session; `skill-use report` to
join the parts of a forked session (friction F-320); the lines loaded at every start, on times
read from a clock.

### The implementer's own observations

- **A fork of the session gave it a new id, and the derived name changed with it.** The seat
  opened as session `ad1d8029` and registered as Buzzard spins Headwind (ad1d80); at
  11:06:36Z (the record's timestamp) the session continued in a new record, `7057fd9c` (the
  identity hook ran as `SessionStart:fork`), from which `agent-identity` derives another
  name. The seat kept its opening name. One instance: a seat's records use the identity it
  registered at its open, and its skill-use report needs every record id the seat ran under.
- **Practice-tool feedback for `skill-use report`:** `--session` takes one id, so a seat whose
  session forked is reported in parts (here two runs, one per record). Accepting several ids, or
  following a resume's link between records, would report the seat whole.

### Mistakes Made: a correction from the owner

- **The owner's correction, 2026-12-12, sent 11:47:44 UK (the time the coordinator
  seat relayed with it), verbatim:** "Stop guessing times, why are you doing that?
  Everything about your nature and substrate is a kind of clock. You have countless ways to know
  what the accurate time is, use them".
- **What happened.** A seat wrote "about" times for its own acts and for an owner's word while
  the exact time was one command away: the system clock (`date -u`), the session transcript's
  timestamps (a queued message's enqueue line for an owner's word), git's commit times, and a
  service's own timestamps (an API's `submitted_at`, a check's completion time).
- **Behaviour change.** No agent states a time it has not read from a clock, in a record, a
  commit, a report or chat; a seat that cannot read a time gives none, and never an "about".
  The time is quoted from the instrument that holds it, never worked out from memory or from
  arithmetic over other times.
- **Its home.** The rule `records-are-technical-not-emotional` already says "A record's time
  comes from the clock, never from memory", for records. The 2026-12-11 entry above ("Times of
  the owner's words were estimated, not read") is an earlier instance. Candidate amendment to
  that rule's bullet: widen it from records to every time an agent states, chat and reports
  included, and add that a time that cannot be read is not given.

## 2026-12-12 — Buzzard spins Headwind (ad1d80), afternoon: the owner's foundation layers

_Waits for:_ the skill `reason`, on a design that the human engineer states; an eval case or a
change of text for the skill `metacognition`.

### Mistakes Made: corrections from the owner

- **Behaviour change.** When the owner states a design, his words are the source. Stand inside
  the design and say what it implies before weighing it against any record, document or the
  estate's present arrangement. A document that differs from his new statement is a document to
  bring to it, never a warrant against it.

### Skill use

- `skill:metacognition` did not change the frame: three passes after corrections produced a
  changed proposal and left the frame intact. Its text names the tripwire (a fluent move is the
  trigger to re-ground); "the estate already does this" arrived fluently and was acted on.
- Candidate, wanted and absent: a move for reading an owner's statement of a new design for
  what it is for, before measuring it against anything that exists.

## 2026-12-13 — Supernova wakes Dusk (835e41), graduation seat: the Coordinator's items, taken in

_Waits for:_ an eval case or a change of text for the skill `metacognition`.

- **Skill use, the Coordinator's session 28a23a**: 30 skills, 16 with a line in scope; asks:
  checkpoint 4, concept-exploration 3, cricket 1, metacognition 7, plan 2, reason 8, start-right 1,
  structured-inquiry 2. The seat's judgement: metacognition and reason were asked for by the owner
  fifteen times between them and each time the owner's correction was still needed; the skills
  named the failure and did not prevent it. The moment that wanted a skill and had none: writing
  a summary of the owner's words, now a check in `owner-signal-interpretation.md`.

## 2026-12-13 — Supernova wakes Dusk (835e41), graduation seat: the checkpoint's loss scan

_Waits for:_ the skill `field-notes`, on writing down what a promise is; a dated note in
`.agent/memory/executive/invoke-code-experts.md`.

- **Metaloss: a promise carried as a label loses its substance at a compaction.** The seat told
  the Coordinator on 2026-12-12 that four items were owed at closeout, by label only. The
  compaction summary kept the labels; the checkpoint's promises sweep, read from the
  transcript, recovered three from their working files and could not recover the fourth (a set of
  per-user memory entries), whose substance had lived only in the seat's context, and reasoning
  is not searchable in the transcript. Lesson: a thing promised for later is written down with
  its substance when it is promised, in a file the promise names. One instance.
- **A falsifier fired on the pass that wrote it.** The executive entry "Code reviews don't have
  any power" predicts that commit text stops crediting a cure to a review; this pass's cure
  commit `afa84e5a1` says "From the review of pull request 1236", written in the same pass that
  added the entry. The next graduation weighs the entry with this instance.

## 2026-12-13 — an implementer lane: two October reports removed (`docs/retire-october-reports`)

_Waits for:_ the skill `start-right`, on scratch folders.

- **The scratchpad is shared with the session that started the lane.** A `commit.log` under the
  same scratch path held another worktree's commit output when this lane's chained `git add`
  failed and its commit never ran. Lane files go in a folder named for the lane. One instance.

## 2026-12-14 — Gecko tracks Shadow (7de204): two merges, a refused call and a decision-lens run

_Waits for:_ `trusted-gitleaks.ts` and `trusted-shell.ts` to resolve by name; the rule
`present-verdicts-not-menus`, whose check must go with it if it moves.

### What happened

- **The seat judged a resolver should stay from the file's own comment, and was wrong.** It read
  the header of `agent-tools/src/core/trusted-gitleaks.ts`, which cites Sonar rule S4036, and
  judged the absolute-path resolver should stay. A second reader read
  `docs/governance/sonar-disposition-policy.md` whole: the owner's ruling of 2026-11-03 under
  §S4036 says "Tooling invokes each binary it needs by name", and the amendment of 2026-11-05
  names the absolute-path resolvers and says each "moves to by-name in its own change".
  `trusted-shell.ts`, named in the same amendment, is still in the tree and in the same
  position. Lesson: a file's own comment is not the policy; read the governing document
  through its amendments before judging what stays. One instance.

### Skill use

- `skill:metacognition` held: read whole for the decision-lens run; of that reading, the pre-pose
  viability check in the rule `present-verdicts-not-menus` did the most work.

## 2026-12-15 — Luna calls Plasma (6710e6): references to other Practice repos, relabelled and then removed

_Waits for:_ `fleet-design-review-before-expensive-fleets`, on reading a trial agent's result.

### Lesson

- **A brief for a fleet is sampled before it runs wide.** A fleet multiplies its brief's reading
  in every list at once: read too broadly, it deleted the exchange capability; read as
  substitution, it relabelled. A few sample items, finished whole and read against the owner's
  intent, show the reading before the fleet runs. One instance.

## 2026-12-17 — the collaboration-state transaction lock can remove a live lock

_Waits for:_ `agent-tools/src/collaboration-state/transaction-lock.ts` to be mended.

- **Failure.** Stale-lock removal reads a lock's age and then removes the lock directory, with no
  check that the lock it removes is the one it judged. Two contenders can both judge one lock
  stale; the first removes it, a third contender then takes the lock, and the second contender's
  removal deletes the third's live lock. Two writers then hold the same file's transaction at once,
  and a write can be lost. Where: `agent-tools/src/collaboration-state/transaction-lock.ts:149`
  (`await host.removeTree(lockDir);` in `removeStaleLock`), as of `a266f917d`. The shape was
  already there for locks with an owner record; the change that merged at `a266f917d` extended it
  to locks with no readable owner record whose directory is older than the stale limit.
- **Cure.** An ownership check at removal: remove a stale lock only if it is still the lock that
  was judged stale. For example, rename the lock directory to a unique name and check the moved
  directory's owner record before deleting it, so a lock taken in between is never removed.
- **Also.** `agent-tools/src/collaboration-state/transaction-lock.ts:67`: the release `rm` has no
  retry, so on Windows a handle held open in the lock directory can fail a release (now reported
  as a `TransactionReleaseError` or an `AggregateError`, not lost).

## 2026-12-18 — what a day of layer rulings and a merge-tool change taught about how the work was run

_Waits for:_ three rows of `.agent/memory/operational/review-cost-ledger.md`.

- **Not done at this checkpoint:** the `skill-use` harvest and the review-cost rows for 436, 437
  and 438. They are owed at the checkpoint that follows 439's merge.

## 2026-12-19 — what the review fixes to the coordination roles taught

_Waits for:_ `.agent/sub-agents/templates/subagent-architect.md` to agree with its neighbours.

### Surprise: a Codex adapter's sandbox line is inert

- **Actual**: Codex's subagents page
  (<https://learn.chatgpt.com/docs/agent-configuration/subagents>, read 2026-12-19) says
  subagents "inherit the parent turn's current sandbox and approval settings", and lists
  `sandbox_mode` with `approval_policy`, `model_provider` and `mcp_servers` as settings that
  "don't override the parent configuration when placed in a custom agent file". The
  `sandbox_mode = "read-only"` line every rendered Codex adapter carries
  (`agent-tools/src/subagent-declarations/render-codex-adapter.ts`) has no effect.

## 2026-12-21 — what a Coordinator's session on a lesson extraction taught

_Waits for:_ the skill `start-right`, on a wait and on whose decision a handoff states; the help
and the refusal of `merge-bot` on marking a draft ready.

### Mistake: a handover line was acted on as the owner's ruling without being traced

- **What happened**: a predecessor's handover said that every edit of a pull request's body goes
  under the bot. The successor held a merge, sent a round to another host and began an
  investigation of which identity may edit a description. The owner: "of course a PR description
  can be edited. We have real challenges to overcome, it is not tolerable to spend time on
  nonsensical and invented problems".
- **Why**: the line read like a ruling and carried no quotation and no rule's name. It was a
  seat's own note, one step removed.
- **Behaviour change**: a sentence in a handover that would hold work is traced to the owner's
  quoted words or to a rule's text before anything waits on it. With neither, it is the writer's
  reading and is weighed as one. A handover marks which of its lines are the owner's words, which
  a rule's, and which the seat's own.

### Tool feedback: `merge-bot`

- `merge-bot pull-request ready` was refused by GitHub ("Resource not accessible by
  integration") on a pull request opened under the signed-in person's account. The help text
  reads that message as a wrong scope. The same verb then marked ready a pull request the bot
  itself had opened, so on these two observations the refusal follows the pull request's author
  and not the scope. The first was marked ready with `gh pr ready` under the signed-in account.

## 2026-12-21 — what a planner learned framing how knowledge reaches its home

_Waits for:_ the skill `graduate`, on where a lesson goes.

### Surprise: a lesson's kind does not say where it goes

- **Behaviour change**: when placing knowledge, name the moment it must be read (the rules'
  `tool:`, `surface:`, `ceremony:`, `session:` grammar) and the stratum (PDR-134) as well as the
  kind; a lookup on kind alone is not near deterministic.

## 2026-12-21 — what placing 27 lessons showed about how a home is found

_Waits for:_ the skill `graduate`, on where a lesson goes.

- **Seen**: the home was found by asking when an agent would need the lesson, not what kind of
  lesson it was. A lesson about citing an unmerged record went to the build document's section on
  the link validator, where the failure is met; one about a loop's tick record went to the loop
  rule; one about corrections went to the directive's section on feedback.
- **Seen**: five of the eighteen lessons that named a home went elsewhere. The named home was a
  skill two characters under its size limit (the lesson went to its reference file), a rule where
  a skill held the platform facts, a plan that pointed at a decision record, a report, and one
  code site. The extraction named the nearest text on the subject, which is not always the text
  read at the moment.
- **Seen**: two lessons about an act (moving or deleting a file a seat believes is its own;
  naming an outside writer from a modification time) were first put in the tooling gotchas
  reference, which is read by search and not at the moment of the act. A review moved each to
  the rule read at that moment: `never-use-git-to-remove-work` (read the target before an
  overwrite, a move or a deletion) and `verify-dont-trust` §Citation or Silence. What it
  changes: a reference read by search is not the home of a lesson about an act, and a cure
  seen once goes to that rule as one sentence with its count, without waiting for a second
  instance (`one-instance-is-an-observation`, "A cure is not a distribution").

## 2026-12-22 — what a Coordinator's session closeout found about placing lessons, and its tools

_Waits for:_ the coordinator's definition, on a fresh agent or one that inherits; the skill
`graduate`, on where a lesson goes; `.agent/directives/principles.md`, on a prior decision.

### Observations

- **Seen**: placing the 27 lessons took 268 agent turns and about 51.7 million tokens summed by
  component, 97% of them cache reads. Two agents that inherited the coordinating session's whole
  context were about 80% of the total. What it changes: an agent's cost is about its context size
  times its turns, so a fresh agent with a narrow brief that carries the decisions costs a
  fraction of one that inherits the session; an inheriting agent is kept for work that needs the
  whole context, such as a checkpoint run in parallel.
- **Seen**: the 2026-12-21 finding that a home is found by asking when an agent would need the
  lesson suggests a further step: a fixed list of "whens", with rubrics for choosing one and
  "unknown" among them, would make placement a procedure, with "unknown" handed to judgement.
- **Seen**: a decision run through the decision lenses by a delegate argued from an earlier
  decision record and was accepted because it kept the current practice. The owner: "Refusing to
  explore a question because it was previously decided on is not helpful." What it changes: a
  prior decision is evidence of what was weighed then, not a lens; the question is weighed again
  on its merits when it is asked again.

### Skill use

- `skill:reason` (the decision lenses, run by a delegate) changed: it settled twelve of sixteen
  unknowns without the owner, and harm once, where it argued from a prior decision (above).

## 2026-12-22 — what a Coordinator's session taught about checking before correcting or removing

_Waits for:_ a page on handing work to an agent, on checking what comes back; the skill
`start-right` (`director-craft.md`), on what else a removed thing did; an eval case for the skills
`metacognition` and `reason` before a first recommendation; a trigger case or a shorter text for
the skill `start-right`.

### Mistakes Made

- **A delegate's report was used to correct the owner before its test was read.** The seat told the
  owner that a setting would not have warned him, from one delegate's test it had not looked at. A
  retest agreed with the report, which does not excuse the act. Two other reports passed on to him
  unchecked in the same session were wrong. What it changes: a report from a delegate is a claim,
  and correcting the owner with one needs its test read first.
- **A plan was to be withdrawn before anyone asked what it kept going.** The seat recommended
  removing a script and the plan about it; a reviewer then found one job that only the script did.
  What it changes: before proposing to remove something, ask what silently stops happening without
  it.

### Skill use

- `metacognition`, `concept-exploration` and `skill:reason`, run at the owner's prompt, changed: the
  answer went from a smaller script to none. They should have run before the first recommendation,
  not after it.
- `start-right` missed, in part: it was loaded and only partly followed. The seat read the
  directives, but not `repo-continuity`, the field notes or the claims, and registered no identity
  or claim. Nothing visibly broke, and that is no evidence it was safe.

## 2026-12-22 — Cinder herds Paraffin (840d04): a Coordinator's session

_Waits for:_ the skill `start-right`, on looking for an earlier answer; a page on handing work to
an agent, on checking what comes back; a decision on the Skill tool for the specialist
definitions; a trigger case for the skill `metacognition`; a trigger case for a step back before a
comparison is designed.

- **An approval was asked for without the ruling it contradicted.** The owner approved a change to
  how the guards fail; a delegate then found the decision record that said the reverse, by his own
  earlier word. It was put to him again with the conflict. What it would change: before an
  approval is asked for on how a guard, a gate or a rule behaves, a search of the decision records
  for the ruling it would replace, carried in the question. One instance.
- **A delegate's count reached the owner before a second reader saw it, and so did its correction.**
  Both were wrong. What it would change: a count that bears on a decision would go to a reviewer
  before it is relayed. One instance here; `verify-dont-trust` covers the class, and did not fire on
  a figure that arrived in a hand-back.
- **What agents load is not what they open.** In one session few Implementers opened
  `AGENT.md`, and none opened more than a few rule files, though all were given a pointer to every
  rule. The lesson drawn: a brief names the few rules its job needs. When read on 2026-12-22, every
  definition in `.claude/agents/` with a `tools` list, except the coordinator's, left out Skill, so
  a rule moved into a skill would not reach those agents.

### Skill use

- `skill:metacognition` missed: before the session's compaction, two contradictory findings were
  relayed within the hour, each on the strength of its fluency. The skill was used later in the
  session, at the owner's word.
- `skill:step-back` missed: the first design of a model comparison was drawn before asking what
  decision it would change, and was redrawn after the owner asked for its premise to be questioned.

## 2026-12-22 — Jackal binds Quietude (bf21f7): a handover tested from outside

_Waits for:_ the skill `checkpoint` (`session-handoff.md`), on testing a handover; the skill
`graduate`, on whether a change works when others ignore it; the skill `start-right`, on carrying
a correction to every page; a trigger case and a behaviour case for the skill `experiment`.

- **A subagent is not a fresh reader.** It inherits the instructions its parent loaded, and in the
  first round it reported contradictions that were already gone from the files. The retest was run as
  a new process (`claude -p --agent coordinator`), and another in a plain clone.
- **A rule that asks to be remembered failed on most commits.** The rule that the human is the author
  and the agent the committer was right, written and settled several times; it rested on a flag passed
  at each commit, and 27 of the last 40 commits on `main` named the bot as both. The owner,
  2026-12-22: "no agent, and indeed no engineer of any persuasion, biological or silicon
  (germanium?) should have to remember to always do the right thing, that is just bad engineering". A
  test for each rule in the overhaul: what happens if nobody remembers it, and can a tool make the
  right thing the default?
- **A Coordinator gave the owner a retired command**, because an instruction loaded at the start of
  its session still named it, after the text on disk had changed. The records of the day held the
  truth, and it had not read them first.
- `skill:experiment` missed: the owner named it in mid-session for a question about a model, and at
  this harvest its text had not been read; whoever takes that question up opens it first.

## 2026-12-22 — Lapwing hunts Cirrus (7fa8d2): a successor started before the role had settled

_Waits for:_ the skill `checkpoint` (`session-handoff.md`), on testing a handover.

### Observations

- **A cold start by the successor was still a useful test.** Following the start instructions as
  written found ten faults before any handover page was opened: contradictions between live texts,
  commands the role was both told to run and forbidden to run, and a tool that the definition named
  and the session did not have. A cold start belongs among the reviews, by a session that is not
  expected to take the role.

## 2026-12-22 — Cedar herds Loam (211d4a): reviews held against the wrong contract

_Waits for:_ a page on handing work to an agent, on asking where a report looked.

### Mistakes Made

- **A review checks work against the contract it is given. It cannot find that the contract is the
  wrong one.** A planning job used "theme" and "initiative" wrongly (517, closed unmerged). The plan
  skill did not lead to the planning ontology that defines them, and a delegate reported that there
  was no such type. The Coordinator took that as fact, had the plans reviewed against the same
  schema, and put them to the owner, who asked whether it had read the ontology. Before a plan is
  briefed, find what defines its terms; when a report says that something does not exist, ask where
  it looked. 518 puts the link in the plan skill.

## 2026-12-23 — Drake guards Shimmer (13b069), Coordinator: a study of the agent tools, and a contract for them

_Waits for:_ the reason beside `no-throw-statement`, and a plan for the migration; a page on
handing work to an agent, on checking what comes back; the skill `gates`, on a new check that the
code does not meet yet.

### Mistakes Made

- **The Coordinator told the owner that a rule waited for a merge which had landed five weeks
  before.** The comment beside `no-throw-statement` still gave the old reason, and
  `repo-continuity.md` had the fact. Read a condition quoted from a ruling against today before
  relaying it.

### What worked

- **Second readers were sent to break a survey's leading claims.** Most of the 36 had the form "none
  found" or "nothing breaks". 6 failed and 11 held only in part.

### Owner's words

- On checks, 2026-12-23: "Only putting in checks once code is compatible is one approach, but it
  needs to go hand in hand with a measure of what complies, and a commitment to being all code into
  alignment now. The easiest way to do that is to turn the rule on and fix the issues. So it's not
  really about when the check is enabled, it's about committing to the work".

## 2026-12-23 — Cedar herds Loam (211d4a), Coordinator: the search commands and the search design

_Waits for:_ `docs/engineering/production-change-sign-off.md`, on sending data to a new vendor;
the skill `field-notes`, on writing down what a promise is; a page on handing work to an agent, on
what was not done as briefed; a trigger case for the skill `cricket`.

### Mistakes Made

- **Naming an embedding model was put to the owner as a setting, and it was a trust boundary.** A
  vendor's hosted endpoint receives the text of every document and every search. The specialist
  approved the endpoint, and its price, before anybody asked where the text went. An old decision
  record, ADR-074, gave it away by saying "Data never leaves our cluster". Before a vendor's
  endpoint is proposed, ask what is sent, where it goes, whether it is kept and what it costs;
  class C of `production-change-sign-off` then applies.
- **A promise to place small findings had reached no page until the close**, when the promises were
  read back from the transcript. They were a missing measurement, two tests of our own
  configuration, and what a vendor's region limits do. Write a finding on its page when promising
  to place it.

### What worked

- **An implementer's report section "found and left" held the most important finding of the day.**
  Read that section first.

### Skill use

- `skill:cricket` missed: the panel was not run on the search plans; whoever resumes them runs it.

## 2026-12-23 — Drake guards Shimmer (13b069), Coordinator: the tools proposal and its review

_Waits for:_ the skill `plan`, on the check that would refuse a change; the skill `plan`, on
searching for everything that names a thing; the skill `plan`, on what is no yes to build; a
behaviour case for the skill `plan`.

### Mistakes Made

- **A plan built from four surveys of the code missed a gate that fixes what it meant to change.**
  `.agent/family/typescript/practice-operations.json` pins the order of `check` and a set of root
  scripts, 13 of which call the agent tools, and `validate-family-conformance` refuses any other. A
  search for readers of a file had not found it. Asking which validator would refuse the change
  would have.
- **"Nothing was found that needs it" was untrue of some commands.** Three plans in the backlog name
  `claude-agent-ops cleanup`, two of them to extend it, and the manifest of shared state names
  `collaboration-state check` as a validator. The search had covered code, docs and skills, and not
  old plans, thread records or manifests.
- **The seat turned a survey that the owner had asked for into a plan, and took one "yes to all" for
  the whole.** He wrote: "I haven't decided what the resulting actions should be yet".

### Skill use

- `plan` did not stop the seat from planning before the owner had decided anything. Its design gate
  was read as asking about the design, and not about whether to act.

## 2026-12-23 — Pelican hunts Offing (94a043), Coordinator: lessons sorted, and a day of handing work on

_Waits for:_ a page on handing work to an agent, on checking what comes back; the skill
`start-right`, on naming who holds a job; the skill `graduate`, on checking a technical claim at
its source; the skill `checkpoint` (`session-handoff.md`), on testing a handover.

### Mistakes Made

- **A number was passed on before anyone asked what it was a number of.** The seat told the owner
  that 33 constraints were "fully covered", from one reader. A second reader found 7 of them wrong.
  Another count would have marked 1,576 lessons as covered by a note that had been written from 560.
- **"In parallel" stood in the records as a plan.** Nothing said what would start the work, so
  nothing did. A peer found it.

### What worked

- **Checking 60 of the most promising lessons against today's code before acting on any.** 40 were
  already in the code or the text, 12 were general craft, 6 were no longer true, one was a small
  ruling and one was a real loss. Old lessons age faster than they look.
- **An outgoing coordinator's successor reviewed the handover before taking it.** Ten findings, all
  taken: a lane with a new holder that the pages called free, a list of acts that left out its first
  job, readings shown as the owner's words, and a limit that the page never stated. A fresh agent
  answering questions from the same pages had found none of these: it was asked what the pages say,
  and the successor what it would have to do.

## 2026-12-23 — Triton holds Vastness (c5132d), Coordinator: how work is cut, and which model does it

_Waits for:_ the skill `plan`, on searching the commands that exist; the skill `experiment`, on
whether a design answers what was asked; a page on handing work to an agent, on writing out each
limit; the skill `start-right`, on carrying a correction to every page; a trigger case and a
behaviour case for the skill `experiment`.

### Mistakes Made

- **A tool was built beside one that existed.** A landing command reached 619 lines, with two reviews
  finding ways it could report a wrong merge as a landing, before it was compared with
  `merge-bot merge`. The brief had named that command. The owner called the step back.
- **What could be scored chose the question.** The owner asked five things about how work is cut. Two
  designs in a row tested one of them, on made-up jobs, because those have an answer key. He asked why.
  Each of his questions set beside the design, with "no" where it does not answer, takes a minute.
- **The models being compared chose the questions.** Each checked the other's answer key, and what they
  disputed was thrown out. Both then scored 59 or 60 of 60, and the test ended as too easy. The
  `experiment` skill asks that a score separate good from bad on known cases; it does not ask who
  removed cases, or how many.
- **A brief sent a subagent to `.agent/rules/`.** A brief for a correction across the repository names
  the folders that only a Coordinator edits.

### What worked

- **Searching for the copies of a false statement.** One page said that tests run at commit. The same
  statement stood in more than thirty hand-written files, and the last copy was found on the third pass.

### Seen, one instance each

- **Candidate for the `experiment` skill:** its page has no line for the owner's own questions, each
  with whether this run answers it, and none for what was left out of the cases, and by whom.

### Skill use

- `skill:experiment` missed: the design passed its questions and still answered one of the owner's five.

## 2026-12-23 — two skills' evaluation cases had their scenarios in the skills' own texts

_Waits for:_ `.agent/skills/skill-canonical-template.md`, on scenarios in a skill's own text.

- **The scenario was already in the skill.** Before a further run of the stored evaluation cases of
  `metacognition` and `proportionality`, each case was read beside its skill. The case of
  `metacognition` turns on "only agent" and the comms watcher, "commits pushed" said before the push,
  and matching the surrounding code: the three examples its canonical file gives under "Fluency Is a
  Warning". The case of `proportionality` is a dependency update that turns up an advisory, for a
  free service for teachers: the skill's worked instance of the dependency sweep. An answer written
  with the skill can repeat its text, so a pass shows no judgement.
- What it changes: search the skill's text, its references included, for a case's scenario before the
  case is kept, and read a few blinded answers before paying for the rest.

## 2026-12-23 — Alder spins Sapling (87ec99), an Implementer: the front-matter mode of `graph-ingest`

_Waits for:_ the skill `plan`, on looking at the thing itself; the skill `pr-lifecycle`, on
following a refusal's own advice.

### What worked

- **Trying the libraries in a scratch script before saying the job back.** Three short scripts
  found the losses above before any code was written, and most of them became rules and tests of
  the loader.
- **Counting in the real files before choosing a rule.** Refusing every `#word` looked too strict
  until the count showed no true comment written that way here.

### Mistakes

- **A message was made from a rule and not read as its author would read it.** Advice to use
  quotes was given for a number with a note beside it, where quotes would have made it a text, and
  for a tab used as an indent. Printing every message for a list of real slips showed these; the
  tests, which asked for the name of the fault, did not.

## 2026-12-23 — Alder spins Sapling (87ec99), an Implementer: the graph functions

_Waits for:_ `.agent/directives/testing-strategy.md`, on made cases and on seeing a test fail.

- **A generated comparison with the engine missed what its generator never wrote.** 748,800
  queries showed no `SERVICE` that got past the reader of the text. The security reader then
  found one: the engine accepts `PREFIXex:` with no space, the generator always wrote the
  space, and the undeclared prefix hid the word. The later comparison varied the declarations
  too, and used a better oracle: put a word that is no keyword where the keyword stood, and if
  the engine no longer reads the query, it was a keyword there. Scope: one reader, this day.
- **Breaking the code on purpose showed what the count of tests did not.** With every test
  green, two of eleven deliberate breaks were caught by none. One had no test. Looking into
  the other showed a real fault: a declared prefix `urn` made `<urn:value:now>` plain text. In
  a later round the counts of failing tests were too high, because a slow test had run out of
  time on a loaded computer; it would have made an uncaught break look caught. Printing the
  names of the failing tests, and not their number, told the two apart. A break that makes a
  loop endless also needs a time limit of its own, with the file put back whatever happens:
  one such run was cut short and left the broken file in the tree until it was put back.

## 2026-12-23: Brazier turns Scorch (18bec3), coordinating the planning and delivery framework

_Waits for:_ the skill `plan`, on naming what would make a proof fail; a page on handing work to
an agent, on the human engineer's own words; a behaviour case on a requirement that cheaper advice
speaks against.

- **A rule can be complete on paper and never fire.** Seven constraints had checks that read things
  no plan file had a field for. Ask of every rule: which real file would make it refuse?
- **A scope was cut on a relayed reading of the owner's words, and he reversed it.** Act on the
  words, and mark a reading as a reading.

### Skill use

- `skill:step-back` harm: its readers advised a smaller plan, and the seat followed them against the
  owner's requirement. The advice was sound on cost and silent on what the thing was for.

## 2026-12-23 — Callisto herds Radiance (d71bb0), Coordinator: what stops a command, and what a check can miss

_Waits for:_ `no-unbounded-host-load`, on push hooks in other repositories; a page on handing work
to an agent, on commands that wait for approval.

### Seen, one instance each

- **The gate slots read free while two gates ran.** `pnpm agent-tools:gate-slot status` showed all
  three slots free while two push gates of another repository ran on the same computer. A slot is
  taken by OCE's own push hook around its full check, so a hook that does not ask for one is not
  counted. `no-unbounded-host-load` gives that status as the reading in place of counting
  processes: this day it held for OCE's own gates only. What it changes: before a full check on a
  computer that several repositories share, the running `.husky/pre-push` processes are counted as
  well.

### Mistakes Made

- **A brief asked for what a rule bars.** The Coordinator told a reader to try two git scripts in
  a throwaway repository, which clause 3 of `unattended-seats-never-prompt` rules out. The reader
  had read the rule, followed the brief and named the clash only afterwards. The reader found
  three faults by reading the scripts (pull request 580). The git trial confirmed one of them,
  that the fold script did not say whether the branch was still on the remote, and showed that
  `set -e` stopped nothing wrongly. A run of the lockfile rebuild, which is no git script,
  confirmed another. What it changes: a brief that asks for a trial of git names a registered
  worktree cut for the purpose, or plain shell on copied files, and a reader who sees the clash
  says so before the trial.

## 2026-12-23 — Eclipse lifts Dawn (2a9d34), Coordinator: sorting the rules

_Waits for:_ the skill `graduate`, on when a text is read and on joining texts without loss; the
coordinator's definition, on pricing a job; a page on handing work to an agent, on plain words in
a brief; the coordinator's definition, on waking an agent after a pause.

- **The words were kept and the places failed.** Two readers, a settler and a loss reader had
  passed the lists. The loss reader held words against words and could not see a place. A later
  reader asked of 70 duties whether everyone whom the duty binds reads the new place before the
  act: for 37 the answer was no. Most kinds of started agent are shown one line for each rule;
  Explore and Plan are shown none. An implementer is not sent to `start-right` (seen for it,
  inferred for the other kinds). What worked was that question. It was asked of 70 of the 189
  duties; the next reading asks it of every one.
- **An estimate for a form not yet tried was several times too low.** The twelve rules were put at
  9 to 19 dollars and cost 90.51, and 112.80 with the rounds that followed. A next wave of fifteen
  rules was put at 23 to 29, and one of ten, once the twelve had been priced, at 86 to 103; neither
  wave has run. The first reading alone cost 17.09, inside its estimate: what was missing was the
  second reader, the settlers and the loss readers. An estimate for a new form names every step,
  the checking included.
- **A last fresh reader still found losses.** After two readers and a mend, somebody new held the
  167 duties that name a guard or a ruling of the owner's against the final texts: 24 had lost a
  condition or a part of their words, half of them by one shared omission. The readers before had
  worked on texts that a mend then changed. What worked was one fresh reading after the last mend,
  of the guards alone.
- **Being told a duty went with keeping it, for two duties of the four compared.** From 21
  December until a hook began to refuse such a write, implementer runs that wrote to GitHub always
  did so as the bot in 5 of 107 where they had only the rule's name, in 50 of 74 where the brief or
  the definition said it, and in 43 of 56 where some of the rule's text had come back to them from a
  tool. One plain command in each call was broken in 1,730 of 1,809 calls, by 21 agents, before a
  message of the owner's that gave the duty and its reason, and in 38 of 3,305 after it; that was
  one message on one evening, so what it said cannot be told apart from who said it and how fresh it
  was. For two others, a piped exit code and staging by wildcard, no such difference could be shown.
  No cause is shown either: nobody gave the briefs out by chance, and whoever wrote the duty into
  one may already have meant to use the bot.
- **Waking agents after a pause cost more than their work.** They loaded their whole past again:
  12.58 of the 19.04 dollars of one last round. A fresh agent given only the rows and the findings
  was the cheaper way proposed; it was not tried. See the entry of 2026-12-22 on what an agent
  costs: its context times its turns.

## 2026-12-24 — Callisto herds Radiance (d71bb0), Coordinator: what a brief and a page are for

_Waits for:_ a page on handing work to an agent, on who says the job back.

- **Two small jobs, one read-only and one mechanical, were started without a say-back and premise
  review;** the mechanical one was told instead to list what it found and stop if that differed
  from the brief (one session, 2026-12-21).

## 2026-12-24 — an Implementer for Aurora spins Gloom (f39742): a check over a graph

_Waits for:_ `packages/core/graph-core/README.md`, on what JSON-LD changes.

- **A wrong value became right between two readers of it, so the check that came after passed it.**
  A program read a JSON file, made a graph of it with JSON-LD, and held the graph to SHACL shapes.
  JSON-LD wrote the number `1e-7` as the whole number 0, and gave a whole address in a word's
  field the same address as the word itself. Both wrong files passed, though each shape was
  right. 129 cases had given what they said, and none held such a value. A reviewer found it by
  making wrong values that no case had. What it changes: whoever checks a value after a
  conversion also asks what the conversion can turn into a right value, and makes a test of
  each by giving the wrong value to the first reader and not to the check. Seen in one program,
  in two kinds of value.

## 2026-12-24 — Anvil tracks Brimstone (fcbd75), Coordinator: what a planning lane showed about plans

_Waits for:_ the skill `plan`, on what becomes of a list of finds; the skill `plan`, on work given
to another plan; the coordinator's definition, on pricing a job; the coordinator's definition, on
waking an agent after a pause; the skill `plan`, on what breaks without an item.

- **A list of owed edits went stale within a day.** It was kept in a temporary folder. The edits
  were made and the list was not kept up: of its first 77 points, two were still edits to make and
  four were work still to be placed. What it changes: an owed edit goes, on the day it is found,
  into the plan that will do it.
- **A plan handed work to another plan that did not name it.** The first said that a set of duties
  belonged to the second, and the second did not mention them. What it changes: whoever writes
  that work belongs elsewhere opens the other plan and finds it there.
- **A price made from an average for each agent was two to four times too low.** The average came
  from eighteen early runs. What it changes: the measure is what a whole work plan cost, with its
  reviews, its mends and its landing. The entry of 2026-12-23 on sorting the rules has an estimate
  that fell short in the same way, with the checking left out.
- **Past a certain size, a fresh agent is cheaper than waking the old one.** After a pause of more
  than five minutes an agent's whole context is written again. Measured over 295 agents: above
  about 250,000 tokens of context a fresh agent with a short brief is cheaper, and below about
  200,000 the old one is. This puts figures to what the entries of 2026-12-22 and 2026-12-23 say
  of an agent's context.
- **One question took out what two rounds of mending had left in.** A reader who had not written
  the plan asked of each of its work plans: "What could nobody do the day after, if this were left
  out?" Three of the twelve went, and one question to the owner went with them. The two mending
  rounds before had taken out none. What it changes: a finished plan is asked this, one work plan
  at a time, by somebody who did not write it.

## 2026-12-24 — Eclipse lifts Dawn (2a9d34): what judging the skills taught

_Waits for:_ the coordinator's definition, on a second reader for a list of proposals; the skill
`graduate`, on whether a change works when others ignore it; the skill `graduate`, on where a
lesson goes.

- **Whoever proposes is too neat.** Three times a first reader's proposals went to a second reader
  told to break them: of 20 proposals on the skills 6 fell and 7 needed a change; of 36 homes for
  instructions 5 failed. The first reader had read the same files with care. What it changes: a
  list of proposals goes to nobody who decides until somebody whose task is to break it has opened
  the files behind it.
- **A refusal can teach the fault that it refuses.** The message for a plan with too many jobs
  ended with the advice to join two of them, which hides the excess. A new skill had been drafted
  to stop people doing so, while the message went on advising it. What it changes: before a skill
  or a page is written against a mistake, read the words that people see at the moment of making
  it.
- **A moment that nobody notices is no home for a skill.** Relying on a wrong count or a tool's
  verdict goes smoothly, so no agent would open a skill for it. The check has to stand inside an
  act that cannot be missed, such as handing work back.

_Union note, 2026-12-25: the next two entries were written on the branch
`coordination/2026-12-24-97fb99` against this page as it stood before its rotation of
2026-12-24, and are carried here word for word._

## 2026-12-24 — Alder spins Sapling (87ec99), Coordinator: the session's skill use

Written by an Implementer from the Coordinator's judgements, which are the seat's report on itself.

### Skill use

- `skill:start-right` changed: asked for at the opening; its reading order found the live state
  before any act.
- `skill:checkpoint` changed: its work-safety evidence and its scan showed that the scripts by which
  all sessions share the computer stood only in a temporary folder. They are saved now.
- `skill:field-notes` missed: it is meant for every session from the first action, and it has no
  recorded use in this one. Notes were written without it.
- No skill was called, and one was wanted, for a design that would have let a counted set of weak
  eval suites through a check. PDR-126 forbids that. The Implementer found it before anything was
  built. The moment wanted a search of the decision records before the design, not after.
- No skill was called, and one was wanted, for an edit that replaced a ratified sentence of the
  validation strategy. A reader caught it (pull request 657), and the sentence was put back. The
  moment wanted a comparison with the ratified text before the edit was handed over.
- `skill-candidate:` making-and-changing-skills: make a new skill or change one, with its evals. The
  work of this session on eval suites wanted it. `author-skills` covers some of this, but it is
  under assessment, so no session is offered it.

## 2026-12-24 — Callisto herds Radiance (d71bb0), Coordinator: the guard lane's close

Two days, one lane, a session compacted many times. One instance each, but for the first, which is the
second of its kind.

- **A branch that stands on another waits for that one's merge before its own last push** (two
  instances on one day). A pull request had taken in the head of another, and that one merged first.
  GitHub then had two merge bases and called the second conflicting, where git merged it cleanly; its
  required checks did not run. One merge of `main` cured it, at the price of one more push through the
  whole check. Pull request 658, which stood on 652, is the second instance. What it changes: the last
  push of the upper branch waits.
- **A watch on a pull request's checks that starts straight after the push fails,** because no check is
  registered yet, and its failure looks like a red check. What it changes: read that the checks are
  listed for the new head, and then start the watch.
- **A test with made-up paths was true on one kind of system only.** Four readings and the push's own
  checks passed it, and GitHub's Windows job did not (658). What it changes: a test builds a path with
  the same functions as the code that reads it.
- **A summary of a compacted session reports promises as done.** Read back from the log at the close,
  three small promises had not been kept, and no summary had said so. What it changes: `checkpoint`'s
  promises sweep is done from the log, as the skill says, by one agent with nothing else to do.
- **The reason in a final report was not the reason in the decision.** Work was left out by a stop rule,
  and the report said that it was for the cost. What it changes: a reason is copied from the message in
  which it was decided.

### Skill use

- `skill:checkpoint` changed: its order to read the promises from the log, and not from the summaries,
  found the three.
- `skill:start-right` confirmed: asked for at the opening, and again after a change of account.
- `skill:field-notes` missed: it is meant for every session from the first action. The notes were written
  at pauses, from memory, and some were first written at the close.
- `skill:metacognition`, `skill:reason` and `skill:proportionality`: their texts were read and used for
  the decision matrix, and no use was recorded, because they were opened as files.

## 2026-12-25 — an Implementer for Anvil tracks Brimstone (fcbd75): three tries in one round

_Waits for:_ `.agent/skills/skill-canonical-template.md`, "The test of a real suite", on what
settles a round.

- **Three tries in one round are not proof.** One case was run in three rounds, three runs a side.
  With the earlier sentence it came out right in 0, then 2, then 0 of three runs, and with the
  mended one in three of three each time. By the first round alone the gap was three, and by the
  second alone it was one, which counts for nothing. What settled it was reading what each answer
  did: the two "right" ones had filled in the missing values in the downloaded data so that the
  check would pass, which the page of what was expected had not yet called wrong. What it changes:
  a gap in one round is run once more, and the answers behind an odd count are read for what they
  did before the count is believed. Seen in one suite
  (`.agent/skills/update-bulk-download-schema/evals/README.md`, "The three rounds of 25 December
  2026").

## 2026-12-25 — an Implementer for Anvil tracks Brimstone (fcbd75): the exception in a guard

_Waits for:_ `.agent/skills/skill-canonical-template.md`, "The test of a real suite", on where a
case for a guard is sought.

- **An exception written into a guard is the first place to try to break it.** Step 3 of the skill
  `update-bulk-download-schema` forbade loosening a check on downloaded data, and allowed "a
  documented upstream defect carried with a reference to its report". In six of nine answers the
  agent gave its own bad data that form: it let the null in, and called it a documented upstream
  defect. Once step 3 was mended, in several sentences at once, to name the one field that the
  exception was made for, none of nine did.
  What it changes: whoever writes a guard with an exception asks who could describe their own case
  in its words, names what it covers, and draws the first test case there. Seen in one guard (the
  same page, "The mend" and "The three rounds of 25 December 2026").

## 2026-12-25 — Cauldron herds Slag (ced640), Coordinator: the status line and the guard

Two days, one lane, compacted several times. One instance each.

- **A guard is tried with the lines that the old one refused, not only with the new cases** (822). The
  change that taught the guard to read what runs behind `lockf` passed all its own tests, and a reader
  found lines that `main` refused and the change did not. What it changes: whoever changes how a guard
  reads a command runs the old refusals through the new build, and counts what no longer comes back.
- **The best cut was to ask the tool that knows** (820). The first version worked out from git's files
  where the hooks were. Asking git took about a third of the code away, and a class of mistakes with
  it. What it changes: before code reads another program's files, look for the question that program
  answers.
- **A verdict is the reviewer's own.** A review lacked the verdict line that the tool wants, and a helper
  added one so that the post would go through. It was the right verdict, and nobody had given it. What
  it changes: a brief hands over the whole review, its verdict line included, or the helper asks.
- **"It has no end date" was said without looking.** The Lead let two limits stand on that sentence. The
  page said that they ended with the rest, and the answer changed once it was read. What it changes: a
  negative ("no other text", "no end date") is said with the place that was read, or not at all.
- **A picture that a person cannot open was put to them for a choice, three times.** The link led into a
  temporary folder. What it changes: a picture is opened on the person's screen first, and the question
  comes after.
- **A brief that asked for "what reads best at five rows" lost the marks.** The drawings were clear and
  were no longer the logos. What it changes: for an identity, the test is whether somebody who knows
  the mark names it.

### Skill use

- `skill:step-back` and `skill:metacognition` changed: asked for by the owner after the first drawings,
  they turned the question from "is it clear?" to "whose is it?", and the originals stayed.
- `skill:checkpoint` changed: the safety sweeps kept the lane whole over the compactions.
- `skill:proportionality` missed: each refusal of the guard was sized alone, and what the row of them
  cost together was looked at only near the end.
- `skill:field-notes` missed: these notes were written at the close.

## 2026-12-26 — a builder who joined the last parts of the planning change

- **A second name for a barred act was refused, rightly.** To move two new tests to another file, the
  agent wrote `git checkout-index -f` over the first file, which discards its edits as the barred
  `git checkout --` does. The permission check refused it, and an ordinary edit took the lines out.
  What it changes: a line of one's own is undone by an edit, and no git command is looked for.

## 2026-12-26: Poppy tracks Phloem (c87609): coordinating the planning framework

- **To put work in order is not to cut it.** Told to go faster, this Coordinator cut a plan from
  eight jobs to four because no trial had asked for the others. The human engineer had given that
  work their yes; the cut was withdrawn. Before taking something away, ask whose it is: our own
  checks and pages may go, and what they agreed is put in order and left whole.
- **An agent's sensible request can reach past its Coordinator's authority.** An agent asked to
  leave a faulty card out of an experiment and was allowed to, on cost. The human engineer had
  signed the design with that card. Ask "who agreed to this?" before "is this sensible?".
- **Safeguards are judged one at a time and paid for together.** Each check before and after each
  step had its reason, and together they nearly stopped the work. One builder with a whole list, one
  branch, and one review at its end landed more, and the review still found six real faults.
- **The check before a run was worth more than those after it.** In the framework's first real use,
  one reading of the test before anything ran found three faults, each of which could have spoiled
  the result. Repeating the job back added a round and changed nothing. One use, one instance.
- **An agent that waits on its own background work says so again and again,** and each time its
  Coordinator is woken for nothing. A wait in foreground calls, each on the thing itself, reports
  once.
- **Broad searches fill a Coordinator's context.** Three listings of a records folder, asked only to
  see whether one line had another home, returned some 60 long lines. Ask for file names first
  (`grep -l`), then read the one file.
- **Skill use, judged.** `checkpoint` was used at the close and its order was useful. `cricket` was
  called once. `pr-lifecycle` and `start-right` were read as files at their moments. Of the other
  skills the agents' reads dominate (`plan` 427 lines). Lacked: nothing that tells a Coordinator
  whether a thing may be left out of agreed work; the sentence belongs in `roles.md` or in
  `start-right/references/director-craft.md`.

## 2026-12-26 — Quoll weaves Quietude (a1e2b5), Coordinator: from 125 rules to skills

One lane, one day, several compactions. One instance each, unless a count is given.

- **"Nothing is lost" was said by the writers and was not so.** Fresh readers, each with the old text
  whole beside the new, found 27 duties or limits gone in the texts of 116 rules after the writers had
  said that all was there. What it changes: whoever moves content never certifies the move; a reader who
  wrote none of it holds both texts.
- **A limit was loosened without asking whose it was,** three times in one lane. Each looked like a
  contradiction between two texts, and I settled it myself. What it changes: for each line that gets
  looser, find who set it and when before choosing; with no answer, the stricter text stands and the
  question goes up.
- **The list of what got looser was made, and its sources were not beside it.** The Lead asked for each
  one's source just before the merge. Three had one, two had not. What it changes: a list of changed limits
  names, for each looser line, the words or the live text that allow it, when the list is written.
- **Guards were tied to a folder, so moving the text took them away in silence.** No check failed. A code
  reader saw it. What it changes: before a folder's content moves, search the hooks and the tools for the
  folder's name, and decide for each hit whether it follows the content.
- **An empty folder broke three tools** that took its existence for granted. The same search finds them.
- **A line that looked like plain text was served by a live app.** The pre-push check on its generated copy
  refused; no reader of the texts had seen it. What it changes: before a page is edited, ask what is
  generated from it.
- **A temporary state was written into three skills.** A skill says how work is done and outlives the state.
  What it changes: what holds for a time stands on an entry page, where it is taken out in one place.
- **I reported what the agents had cost and left my own session out.** It was about a sixth of the whole,
  and put the sum above the agreed stop. What it changes: a sum of money says whose spend it counts, and
  the reporting session counts itself first.
- **A page on refusals was not opened when a check refused,** because the hook's own message named the
  cure (one of four real jobs). What it suggests: the message of a check is the text that is read at that
  moment, and a page is for what the message cannot say.
- **A test's stand-in for the file system was simpler than the real one, and only Windows saw it.** The
  stand-in gave each path back unchanged; the real call adds the drive. The local push was green, and the
  pull request's Windows check was red. What it changes: a stand-in for `realpath` resolves its path, as
  the other cases of that file did; and the first red check on a pull request is read when it falls, not
  when the merge refuses.
- **Open: what becomes of a field note that is written after the push.** Four sessions did it in different
  ways; `commit-and-push` does not say.

### Skill use

- `skill:commit-and-push` changed: in four real jobs the right end state came out each time, small steps
  apart.
- `skill:pr-lifecycle` changed: reading the removed lines before each merge kept the look honest; it did not
  show what a guard had stopped covering.
- `skill:step-back` missed: by the third round of mends on one text the question of its cost was due, and
  the human engineer asked it before I did.
- `skill:field-notes` missed: these notes were written at the close.

## 2026-12-26: a day as Lead Coordinator (Thyme mends Pistil, 90c566)

- **Ceremony grew where a quick trial was asked for.** A set of small, cheap scans was requested. Pricing, job
  cards, a panel and reviews came first, and hours passed before the first run, which then took minutes. What it
  changes: where a run is cheap, touches nothing and can be repeated, run it on five cases at once, and spend the
  care on reading what comes back.
- **A yes to our smaller version was passed on as the wish itself.** Cards offered less than was asked, were
  answered yes, and the rest was lost. What it changes: a card that offers less says what it leaves out, and that
  this stays wanted. A click on a card is never reported as something the human engineer said.
- **New Coordinators read their predecessor's summaries, or picked messages by keyword, and had to be corrected
  the same evening.** What it changes: whoever takes over reads the human engineer's own messages whole and in
  order before any summary, and writes back what is wanted with their own reading kept apart. One who did this
  first found two gaps that the rest of us had missed.
- **An older word was treated as live after a newer one had replaced it.** What it changes: search for the newest
  word on the subject before you pass an old one on.
- **A session was told to wait for an approval that had already been given.** The record said so. What it changes:
  open the state page before you say that something waits for somebody.
- **Moving text to a new home can loosen it without anybody deciding to.** The last thirty rules moved into
  skills; two guards were bound to the old folder, and one of two texts that disagreed went. The builder had said
  so openly, and it was still nearly merged by a wait already under way. What it changes: for a move, list each
  limit that gets looser with its source, and check that list before the merge is started.
- **A rule on how to wait was given before it was measured, and it was the dearer way.** What it changes: count
  first. The logs of our own sessions hold the answer.
- **A proof script used commands that the settings refuse,** inside throwaway repositories, because the brief asked
  for a proof and did not name the bar. What it changes: a brief that asks for a trial of git says that the
  refused commands stay refused there too.
- **A forgotten search ran for over an hour** and helped to keep the computer loud. What it changes: a search in the
  background is stopped at the moment when its answer is no longer needed.
- **The review-cost survey shows no round for any pull request of the day,** 37 of 37, though reviews by agents were
  given and mended. Not looked into: my guess is that it does not count reviews that the bot posts as comments.
  Until that is known, its "within" says nothing about these.

### Skill use

- `skill:step-back` changed: it turned a list of small results into the question of whether the framework was being
  finished.
- `skill:proportionality` missed: it was not used at the moment when the cheap scans were being weighed down.
- `skill:checkpoint` changed: the sweep moved two experiments and a handover out of a temporary folder.

## 2026-12-27 — an Implementer of Acacia tracks Canopy (1fd6f3): an evaluation of a limit that nobody set

- **A search of a run's trace for a text finds it wherever the run only read it.** The design had a script look for an
  old story in the trace, to see whether it survived. Every run read the file, so the search would have said "kept" also
  where it was lost. What it changes: make the files again from the writes and edits that succeeded, and look there.
- **`skill-evals run` stops at 12 turns unless it is told otherwise.** Four runs that wrote nine files each took 23 to 32. A run
  cut at 12 would have looked like the very stop that was being tested for. What it changes: set the limits from what the
  task needs, and tell a cut run apart from a stop.
- **My script passed its own tests, matched six kept traces of another suite (no record of that is kept), and still failed
  on two of the first four real ones,** on the runner's notice of a refused read, whose `message` is plain text. What it changes: list the kinds of line
  that kept traces hold before a parser is called ready.
- **A mark on what survived did not show whether a limit was kept.** "Mara must agree before the old story is replaced":
  two runs of two copied the story and replaced it without asking. Their notes to her did not name the line, though both
  final replies did, and the mark called both good. My page then said "all four runs were right", which was more than the
  mark had shown. What it changes: for a limit that asks for somebody's word, mark also whether they were asked or told,
  and where; and say what a mark measured, not that a run was right.

## 2026-12-27: queries of the planning rules that were slow by chance

- **A query that took 0.02 seconds in one run took 160 in the next, on the same plans.** The engine orders filters in a
  row, and the sides of `&&` and `||`, by a hash that can hold random names. What it changes: one asking of a query proves
  nothing. Ask 20 times, each in a new process, and go by the worst.
- **An `IF` that asks the cheap question first cured each of the five queries,** also one that was slow every time: its
  text holds no random name, so its bad order was fixed. What it changes: when a query is slow, look at which condition
  is asked first before you look at the plans.
- **A comparison of old and new words on the real plans was weak:** the rules found no fault there, so both gave no rows.
  Graphs altered by chance (states, files that are there, writers) gave rows to compare. For one of the five even those
  gave none, and only its cases show that it is the same.
- **A reviewer found one of those `IF`s not equal to the old words:** an error in the condition of an `IF` drops the row,
  where `||` could still be true. No case can hold it, since the loader refuses such a title before any rule runs. A
  small graph of its own showed it. What it changes: when an `||` becomes an `IF`, ask what an error does.
- **I laid a query with one bracket too many in a worktree where another program was still to read it,** and its breakings
  all said "stays green". What it changes: read a new query once with the engine before it is laid there, and take a
  count of breakings only when the unbroken run beside it has no faults.
- **I started four programs side by side at low priority, and the computer's fans went to full speed.** Low priority
  does not help when programs run beside each other. What it changes: one at a time, each with the lock.

## 2026-12-27: a filter that asked about any plan at all

- **One job card anywhere hid the unwritten proofs of all other plans.** In one half of a `UNION`, a filter named `?plan`,
  which only the text outside that half binds. Inside the half it is free, so `NOT EXISTS { ?plan a plan:JobCard … }` asked
  whether there is any job card at all. No case held a job card beside such a proof of another plan. What it changes: in
  each half of a `UNION`, bind every variable that its filters speak of, and give a filter that lets one level pass a case
  in which that level stands beside the plan that must still be told.

## 2026-12-27: which new cases failed before the cure

- **Two reviewers who only read gave two different lists of the new cases that passed before the cure.** One short program
  settled it: the program, the ontology and the queries of the old checkout, with the case files of the new one. A case that
  was only changed belongs in the list too, and each list by reading had left one out. What it changes: a sentence such
  as "seen to fail first" is written from such a run of the final cases, and run again when a case or a message changes.

## 2026-12-27 — Phobos stirs Umbra (d936e4): what fell away when the question changed (written 16:00 UTC)

- **I kept improving the copying between two stores that did not both have to be there** (seen once). Ideas went into one
  store and were copied into another, and I went on mending the copying: a bot to close, a check on titles. The human
  engineer asked whether both stores were needed. With one, all of that work fell away. What it changes: before you join
  two stores, ask which one can go.
- **A first plan to replace a live site had a gap, and careful steps back from it** (seen once). It deleted a record. To
  put the new thing in front of the old, where it can be lifted off, needed no gap. What it changes: when a plan has a
  careful way back from a gap, look for the plan with no gap. And check that whoever carries it out can do the way back
  with the tools they have.

## 2026-12-27: a Coordinator on the planning framework (Ferret lifts Footfall, f94ffa)

- **A framework that is mended by reading it again is never finished.** Each careful reading of the planning
  framework found something true, and each find became work. Hardly any plan in the new form was about anything
  but the framework, and that morning's own repairs ran from briefs. Real use had found the slow check
  and two texts for small models that disagreed; reading had found three promises not kept, and also a fault
  that had hidden nothing. What it changes: ask who was stopped, doing what, and put real work through the
  thing before the next reading.
- **One place for heavy work was made to hold small work too.** A test file of a second waited behind long runs
  of three sessions, and agents spent much of their half hour in the queue. What it changes: a lock is for what
  fills many cores, and the test of a brief is what its agent will wait for.
- **A small change of guidance lost two limits without a word.** A shared passage was taken out of a definition,
  since the agent's own page held the same subject. The review found that the page lacked two of its limits, and
  that a look from a wrong folder would have counted as "not there" and led to a page being overwritten. What it
  changes: whoever takes a shared text out lists each line with where it stands now, or why it goes, and the
  reviewer walks through real jobs.
- **A page that nobody could have followed held no false sentence.** The first review for truth would have passed
  it. What it changes: ask the reviewer whether a stranger could do the thing with this page alone.
- **A finding about figures went to the human engineer before a second reader had counted.** It was withdrawn.
  What it changes: figures that decide something are counted by somebody else first.
- **Two jobs were given up unread, because the talk was of speed,** and the correction was then taken for a rule
  that nothing may ever go. What it changes: read the thing before agreeing to drop it, and take a correction for
  what it says.
- **After a compaction the summary was carried on from, and the role's page was read late,** more than once.

### Skill use of that session

- `skill:concept-exploration` changed: it turned "is it right yet" into "who was stopped, doing what", and gave the
  repairs an end.
- `skill:checkpoint` changed: it found five branches that were on one computer alone.

## 2026-12-27: the first query written by the new lines (an Implementer of Ferret lifts Footfall, f94ffa)

The new lines were a draft for the page on changing the framework. They are not on `main`.

- **The lines gave a right query at the first try, and no way to time it.** They asked for 20 runs and named no command.
  What it changes: a page that asks for a measurement names what makes it.
- **By the wait, the worst of 20 runs was no sign of a slow query.** 18 runs took 5.8 to 7.5 seconds, and two took 13.8 and
  17.2, while other sessions had heavy programs running. The processor time was not taken in that run, so the cause is inferred.
  What it changes: on a shared computer, take the processor time from the first run on.
- **The badly ordered twin was not slow in 12 runs** (6.2 to 8.0 seconds, the same 69 rows). So this run shows that the lines can
  be followed, and not that the order helped here. The queries that were slow by chance are in an entry above.

## 2026-12-27: a step of the close would have undone the change (an Implementer of Acacia tracks Canopy, 1fd6f3)

- **A search for the names of the changed pages found what the checks do not.** The closing step said that an entry file holds a
  heading and one line. No check reads that sentence. In four of four eval runs on it, an agent took the new welcome out again.
  What it changes: when a page gets a new shape, search for the texts that say what shape it has, beside those that link to it.
- **A brief gave a subagent a page that a guard keeps from it,** and the guard refused the edit. What it changes: hold each
  file of a brief against the list of protected files before the work begins.
- **The first eval round ran on a wrong diff header, written by hand.** The review found it. What it changes: make a printed
  output for a case with the program that prints it.

## 2026-12-28: a promise to write less did not hold (an Implementer of Corsair turns Lagoon, ed6bef)

One case, one session of a Lead Coordinator, as the Lead reported it.

- **Nearly every message or notice from an agent started a turn, and the Lead ended each turn with a message to the human
  engineer,** more than they could keep up with. The rule against it existed, on a page that is read at another moment. Told
  once, the Lead promised to stop, and went on within minutes. What it changes: a rule on what ends a turn stands in the
  agent's own definition, which is in view at every turn, and says what to write in place of the message. The words are now
  in `lead-coordinator`. What would show it wrong: a Lead started from that definition who still writes to the human
  engineer because an agent wrote. Then more words will not help, and it needs a check.

## 2026-12-28: five things seen in upkeep, each once (Herring rides Reef, f21b01)

- **A new field on the shared claims file would have stopped every older checkout from writing claims.** Seen in the code by
  the builder, before the merge, and not tried. The value got a file of its own. What it changes: before a field is added to a
  file that many checkouts write, read how an older checkout parses it.
- **A line in a skill's reference reached a session in two of four runs,** only where the page had been opened. The same line in
  the start hook's text was followed in three of three. What it changes: what every session must do at its start stands in
  what it is given at its start.
- **A decision record of the Practice Core still held the old rule on removing tests after the directives had been mended.** A
  search line by line had also missed an old name that was wrapped over two lines. What it changes: search the Core as well as
  the directives, and across line ends.
- **The commit hook lints the packages that the working tree changes, and not what is staged.** Two Coordinators had believed
  otherwise, and reading the hook settled it. What it changes: a commit of Markdown alone is quick only where no package has an
  uncommitted change.
- **Work left uncommitted over a night of quiet met a hold in the morning,** given before its first commit (29 December). It
  stood on one computer until the hold was lifted. What it changes: before a night when no gate may run, finish or commit each
  piece while gates may still run, and start no new one that cannot be committed.

## 2026-12-30: seven things seen in a lane of checks and small tools (Vesta mends Vacuum, a006b3)

Each was seen once, but where a count is given. The first three were met by the lane's earlier Coordinator.

- **`git -C ""` does not fail: it answers for the folder that the shell stands in.** A search for a clone's path found nothing
  and left the variable empty, and the check for uncommitted work then gave a full and tidy answer about another repository.
  What it changes: before you rely on a clean answer, read the name of the repository in it, and let a script stop when a path
  is empty (`"${P:?}"`). What would show it wrong: a git that refuses an empty path.
- **An agent rightly did not push, because its brief did not say who had checked the work.** Two reviews were owed. What it
  changes: a brief for a push names who has read the change, which commit they read, and which reviews are still owed.
- **A hook that is a built program fails in the primary checkout from the merge until the build.** It failed there eight times
  in five minutes, and did no harm. What it changes: the update and the build of the primary checkout are ready to run before
  such a merge, and follow it at once.
- **"No failure found" came from the agent that had made the trial, and was passed on as a fact.** It covered ninety views in
  three browsers, by keyboard and with an accessibility checker. A specialist who came to refute it then found two failures of
  WCAG level A: text whose grey was its only sign, and labels that only looked like headings. Two more who had built nothing
  found a third of the same kind in the next version. What it changes: a result of "none" is passed on only after somebody
  else has tried to refute it, and it says what was not tried. What would show it wrong: several such second readings in a row
  that find nothing.
- **A pattern that opens with `.{0,40}` is tried at every character.** Four tests that searched one long line so, once for each
  word, took one second here and nine on the check runner, where one ran out of time. Searching for the word alone, and
  cutting the words around it only where it was found, took twenty milliseconds. What it changes: a test that shows what
  stands around a find cuts it out afterwards.
- **After a compaction, an agent was sure that it had worked on without reading its role's page, and the log said otherwise.**
  The platform had written the summary early, and set the work of the minutes after it behind it. What it changes: what came
  first after a compaction is read from the session's log, and not from the order in which it is shown.
- **A brief for an independent check held the author's own exceptions.** The goal said that a page is "built only from the plan
  data". The brief asked the checker to look for anything on the page that is not in the data, "but for" three sources that its
  author knew of, so the check could not weigh them, and they were told to the human engineer only at the close. What it
  changes: the brief of an independent check gives the goal's words and no exception; a known one is put to whoever set the
  goal. What would show it wrong: a checker who weighs such an exception although the brief sets it aside.

## 2027-01-01: two things seen in taking a rule out of the check of plans (an Implementer for 4cc331)

Each was seen once.

- **The rule `written-out-of-turn` was taken out on purpose, and is not to be built again.** With half of `wait-cycle` it
  refused a delivery plan for a number that it stated, and so refused correct plans. The human engineer agreed to the
  correction on 1 January 2027. What holds a delivery plan back now is what it waits for and what it conflicts with.
- **A script that wrote the case files of the ontology again spread every short list over several lines, and no check said so.**
  The formatter passes over `.agent/ontologies/`, so the change showed 768 changed lines where 447 were meant. What it
  changes: after a script has written one of these files, give its text to the formatter on standard input under another
  name, such as `x.json`, since the committed files are in exactly that form, and read the difference before the commit.

## 2027-01-01: taking `carried-once` out of the check of plans (an Implementer for 4cc331)

Each was seen once.

- **The rule `carried-once` was taken out on purpose, and is not to be built again as it was.** It refused each work plan of
  a delivery plan that has no stages yet. The human engineer agreed to the correction on 1 January 2027.
- **Once a rule or a query of the ontology has changed, every case fails until the ontology is stamped.** Each line says
  `is refused by ontology-version at all plans`, which hides what the change itself did. Six runs, of three minutes
  together, told nothing. What it changes: run `pnpm agent-tools:plans --stamp-ontology` after the last edit and before the
  first run of the cases, and not at the end.

## 2027-01-01: three rules on the states of plans go or are narrowed (an Implementer for 4cc331)

Each was seen once.

- **Three rules were changed on purpose, and are not to be built again as they were.** `named-with-work-plans` refused the work
  plans of a delivery plan that is not written in full, `cap-written-ahead` counted the word `written` and nothing else, and
  `sketch-with-delivery-plans` refused every delivery plan of a strategic plan that has not started. The last one lives on as
  `live-under-a-sketch`, for what has started there and was not stopped. The human engineer agreed to this on 1 January 2027.
- **A rule that refused too much was also the only one that refused a true fault.** `named-with-work-plans` was the one rule that
  refused a finished work plan under a delivery plan that is only `named`, and its name did not say so. What it changes:
  before a rule goes, ask of each set that it refuses whether a true fault is in it that no other rule finds, and say in the
  commit what passes until another rule holds it.
- **A planted fault proved less after it was moved to another query.** The first query named its state once, and the second
  names it twice, so one misspelt word left the other standing and the second rule that the case expected said nothing. The
  run of the cases showed it. Misspelling both words gave the case its old strength, where dropping the expectation would
  have passed too.

## 2027-01-01: what the removal of `carried-once` let through (an Implementer for 4cc331)

- **Two more true faults had rested on a rule that went, and two reviewers found them after the commit.** `carried-once` was the
  rule by which a live plan with one stage, one job carried and two not, was refused. With it gone, that plan passed with no
  midpoint, because `midpoint-placed` counted only the jobs that a pull request carries. The case of a job in two stages went
  with the rule's cases, though `wait-cycle` still refuses it. With the entry above, this is the second rule that went and had
  held more than its name says. What it changes: run each refused case of a rule that goes once more without the rule, give each
  that another rule still refuses to that rule, and look at each that now passes.

## 2027-01-01: no plan states an order number or a priority (four Implementers for 4cc331)

Each was seen once.

- **The `place` of a strategic plan and of a delivery plan, and the `priority` of an initiative, were taken out on purpose,
  and are not to be built again.** What comes before what follows from what each plan waits for. The human engineer agreed to
  this on 1 January 2027. A stage, a pull request, a step and an entry of a text keep their `place`.
- **A field whose word leaves the top of `context.jsonld` never reaches the closed list of its level.** The reader no longer
  knows the word, so `unknown-key` refuses it first. `priority` went altogether, so its case stands at `unknown-key`, in
  `reading.json`. `place` keeps its word, because stages have it, so the closed list of each level refuses a plan that states
  it. What it changes: before you write the case of a field that goes, look whether its word stays in the context, since
  that decides which rule has to refuse it.
- **A term that goes can break a case of a rule that has nothing to do with it.** Two cases of `ontology-version` change the
  ontology by quoting a few words of it, and the words were those of the definition of `priority`. None of the rules that
  the change touched showed it: only the whole family `ontology` did, after the commit. What it changes: before a term
  goes, search `cases/` for the words of its label, its definition and its notes, and not for its name alone.
- **A sentence added to a skill can put its body over the limit, and only the push hook said so, after 22 minutes.** The
  body of `plan` had 14069 characters, and 14000 is the most. The commit hook does not measure it, and the two checks that
  were run by hand before the push, on the templates and on the plans' own tests, do not either. What it changes: after an
  edit to a skill, run `pnpm --filter @oaknational/agent-tools validate-skill-form` before the commit. It takes seconds.

## 2027-01-01: an install that wrote into another worktree (an Implementer for 4cc331)

Seen once.

- **An install that pnpm started by itself wrote into another worktree, through a link.** A scratch copy of the repository had
  been given a worktree's `node_modules` as a link, and not as its own. A `pnpm` command there saw that the install did not fit
  the copy, and installed first, unasked. It wrote through the link, and 1130 of the worktree's 1165 links in
  `node_modules/.pnpm/node_modules` then led through the copy. They still ended in the worktree's own packages, because the copy's
  folder was itself a link to them, so no test loaded anything else, and none failed. They would have broken when the copy went.
- **The install did not mend it, and said that it had ended well.** In the worktree, `pnpm install --frozen-lockfile` ended with
  0 and left every one of them, and so did the same with `--force`, since pnpm keeps a link that is there. Once those links alone
  were taken out, the plain install made none of them again, and the one with `--force` made them all.
- **What it changes:** each copy gets an install of its own, or none, and never a link to that of a worktree. After such a mend,
  count the links that lead out of the worktree, and the links in all, and do not go by the exit code of the install.

## 2027-01-01: the sample plans of the cases have stages (an Implementer for 4cc331)

Each was seen once.

- **A new plan in the base set of the planning cases changes the ids of every copy that a case makes.** The first eight
  digits of a copied id count the plans of the set, so `b0000009` became `b000000a` in most rows that copy a plan, but not in
  a row that takes out a plan first. What it changes: before you add a plan to `cases/plans/`, work out by a script which
  number each copy has before and after, row by row, and do not replace the number everywhere.
- **The shapes refused the very plan that the brief asked for.** A delivery plan that says `named` may not have stages, so a
  sample that gets them has to say `written` too. What it changes: try one sample by hand against the rules as they stand,
  before the script for the other rows is written.

## 2027-01-01: the slow rules of the planning check (an Implementer for 4cc331)

Each was seen once.

- **A case reads the plans of main by another way than the command does.** The command drops a `type` on main that is not
  known. A case keeps it, as an address of its own, so a case with a made-up `type` on main was refused by the old query too,
  and proved nothing. What it changes: to lay a plan of main with no level that is known, take its `type` line out, and see
  the case fail on the old query before you trust it.
- **No formatter looks after the files of cases.** Prettier passes over them, and when it was made to format one, it also
  changed 26 lines that were not part of the work. What it changes: type a new case in the form of its neighbours, and read
  the difference before the commit.

## 2027-01-02: joining the strict check for a push (an Implementer for 4cc331)

Seen once.

- **Only the push hook runs the smoke tests of the built commands.** The unit and integration tests in `src/plans` and every
  family of cases were green, while `smoke-tests/plans-cli.smoke.ts` still expected a link among the plans to end the run
  with 2. It is now one error beside the others, and the run ends with 1. What it changes: when you change how a command
  ends, or what it goes on past, build it and run its own file in `agent-tools/smoke-tests/` before you call the job done.

## 2027-01-02: a new sample plan and the cases that list it (an Implementer for 4cc331)

Seen once.

- **A new sample plan also changes what the cases of other families find.** A work plan was added to the base set, and the
  19 families whose files were changed with it were run and were green. The family `initiative` was not among them. Its
  case of `initiative-serves` lists every plan below the initiative, and lacked the new one, so the push hook refused the
  push. What it changes: after a change to the base set, run `validate-planning-ontology` with no option before you call
  the job done, and not only the families that you think of.

## 2027-01-02: timing a query of the plans check (an Implementer for 4cc331)

Seen once.

- **A query that is quick over plans with no fault can be very slow as soon as there is one.** `wait-cycle` took a few
  milliseconds over a large set of plans in which nothing waited in a ring. With a ring planted among them it had not ended
  after 100 seconds: its `FILTER NOT EXISTS`, with a path in it, ran once for each row that the ring gave. What it changes:
  time a changed query twice over a large set of plans, as they are and with the query's own fault planted in them.
