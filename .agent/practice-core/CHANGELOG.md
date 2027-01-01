# Practice Core Changelog

Changes to the Practice Core files, newest first. Each entry records the repo
that made the change and what was changed. This file travels with the
Practice Core package.

## [open-curriculum-ecosystem] 2027-01-01 — the Goal Alignment Reporter goes, and the goal is a view of the plans

- **The change.** The role Goal Alignment Reporter is taken out, with its check and all that started it. The current
  goal is a view of the plans: one path from the vision to the live delivery plan. No goal stands outside the plans.
  The Lead looks at progress about every three hours of active work, and still acts on each finding of drift.
- **Why.** The owner's words: "from now on we do not have goals outside the plans, we have a view of the plans that
  defines the current goal".
- **What a receiving repo does.** It stops its Reporter, removes what starts it, and reads its goal from its plans.

## [open-curriculum-ecosystem] 2026-12-30 — a program is the lowest tier, each type of subagent has its limit, and a Lead starts Coordinators

- **The change.** `program` joins the tiers, below `light`: what a script can do goes to a script and not to an
  agent. A subagent runs for at most 15 minutes or 15 turns by default, 30 or 25 for the types that build and push,
  and 50 or 50 for a Coordinator, in place of 30 minutes or two compactions. Then whoever started it stops it safely,
  reflects, and gives a refined job to a new one. No agent starts a wait without an end. On trial, a Lead may start a
  Coordinator as a subagent, for one bounded piece of a goal: it holds no seat, and leaves the state on the goal's page.
- **Why.** The owner's words, after agents had hung for hours "because they were waiting for state that would never
  come", and a fleet had run by hand what one script could.
- **What a receiving repo does.** It brings its briefs and templates to the new limit, and gives its Coordinators a
  check that wakes them, since a hung agent is silent.

## [open-curriculum-ecosystem] 2026-12-30 — a job that a later one builds on is reviewed first

- **The change.** `roles.md` now says that any such job is reviewed before the later one starts, inside a delivery
  plan or not, and that high-risk work keeps its specialist review.
- **Why.** A shortening had loosened it, and nobody had agreed to that.
- **What a receiving repo does.** It checks its own text for the same loss.

## [open-curriculum-ecosystem] 2026-12-30 — no branch is on one computer only

- **The change.** A Coordinator's aim is always no unpushed branch and no open pull request, and more than one
  of either is a tripwire: it starts nothing, and clears first. This takes the place of the limit of two open
  pull requests. A branch is pushed with a pull request that is meant to merge, or is deleted, with or without a
  worktree, and nothing else is pushed. The Lead answers for every clone on its computer.
- **Why.** The owner: "no branch on this computer is only on this computer, ones we keep are pushed and in a PR,
  ones we do not keep are deleted." Branches without a worktree had gathered where no list of worktrees showed them.
- **What a receiving repo does.** It lists every local branch in every clone, decides on each, and only then relies
  on the limits. It takes out each text that keeps a branch, or a tag, for its history.

## [open-curriculum-ecosystem] 2026-12-30 — one goal for each Coordinator, and two goals at a time

- **The change.** A Coordinator works on one goal of the signed set, in place of two related areas. At most two
  goals are in progress, each with one Coordinator, and the Lead holds none. Work between goals goes to one
  agent, and the Lead notes where it fell. Routine upkeep is done in rounds by the Lead's agents.
- **Why.** The owner, asking for it: a limit on the goals and not on the work means "that more resources are given to
  finishing any one goal", and less change of subject for the Lead.
- **What a receiving repo does.** It names who holds each goal in progress. Goals beyond two wait, or are set
  down with a page to resume from; nothing is stopped only to meet the number if a goal is close to met.

## [open-curriculum-ecosystem] 2026-12-30 — the goals are agreed by a skill, and the Reporter makes one check

- **The change.** The Lead and the owner write, sign and change the goals by the skill `agree-goals`, with two
  signatures. The owner's own edit of the file is a signature. The Goal Alignment Reporter is started afresh by a
  hook in the Lead's session, or its watch, makes one check, reports and ends. What the entry below on three signatures says of
  the Reporter's signature, and what older entries say of its session and its proposal, no longer holds.
- **Why.** The owner asked for the split: it keeps the role narrow, and its start does not hang on the Lead's
  memory.
- **What a receiving repo does.** It takes the skill, the narrowed role and the hook together.

## [open-curriculum-ecosystem] 2026-12-30 — nobody keeps a list of what waits for the owner

- **The change.** `roles.md` now says that what only the owner can decide or do goes to them at once, on a
  card, and that nobody keeps a list of what waits for them, a session in its own record included. At night
  a card waits until morning, or for as long as they asked for quiet, save, by our reading, for a harm that
  grows. A brief names the skill that holds a rule, and does not repeat the rule. The Lead's duties take in
  the project's own instructions and, by our reading, its settings and workspace files.
- **Why.** The owner: "If there are unknowns they immediately get run through the decision matrix, and if
  they survive you ask me", "giving me a list is never permitted", and, of a list of what waits for them,
  "it is a bucket of later that gets ignored".
- **What a receiving repo does.** It takes out each page and each step that keeps such a list, in a session's
  own record too. A question on its way to its owner stands in one sentence beside the work that it holds
  back, and goes out in the step that settles it.

## [open-curriculum-ecosystem] 2026-12-30 — the Goal Alignment Reporter, and three signatures on the goals

- **The change.** The Goal Aligner is renamed the Goal Alignment Reporter. It, the Lead and the owner each sign the
  goals, and only the owner's signature puts them in force. After every report the Lead determines the progress towards
  each goal by the criteria of its plans, and acts where two looks in a row show nothing newly met.
- **Why.** The owner asked for it. The name shows that all agency stays with the Lead, who answers for progress.
- **What a receiving repo does.** It renames the role and its definition, and adds both duties to its Lead's
  definition.

## [open-curriculum-ecosystem] 2026-12-30 — the Goal Aligner reports on alignment alone

- **The change.** The Goal Aligner no longer asks whether the work progresses: the Lead answers for that when
  they tell the owner how work goes. It proposes the goals once, at its start, as a simple expression of what the
  owner's agreed plans lay out, with no steps of its own, and once agreed only the owner replaces them. It sends
  the Lead one report at every check, also when all is aligned, and has no other exchange with anybody. The entry
  below, on progress, no longer holds.
- **Why.** The owner defined the role anew after its first night, for the separation of concerns and a narrow remit
  that keeps its context for a long time. In that night nearly all its noise came from the question on progress, and
  while it counted steps it listed a piece of work without placing it against any goal.
- **What a receiving repo does.** It takes the steps out of the goals that it proposes, and has the Lead act on each
  report that is not "aligned".

## [open-curriculum-ecosystem] 2026-12-29 — the Goal Aligner also asks whether the work progresses

- **The change.** The Goal Aligner answers two questions for each signed goal at each check: is the work
  aligned with it, and has the work progressed towards it since the last check? Anything but a clear yes to
  both goes to the Lead as a report. A yes to the second names a step that was not done then and is done now.
- **Why.** The owner asked for it. Work can be aligned all day and finish nothing, and the first form of the
  role would have said nothing about that.
- **What a receiving repo does.** It has each goal signed with its steps, small enough that one is done between
  one check and the next, and tells its Lead that more work which ends no step is no answer to a report.

## [open-curriculum-ecosystem] 2026-12-29 — the Goal Aligner is a role, and so is the Lead Coordinator

- **The change.** `roles.md` has two new entries, and PDR-144 names them. The Goal Aligner keeps the goals
  that the owner has signed, checks at set times whether the work serves them, and sends the Lead one
  report where it does not. The Lead Coordinator was a variant of the Coordinator and now has an entry of
  its own, which says that it acts on every such report. The intake role is marked as deprecated.
- **Why.** The owner asked for both, after a day on which the work left the priorities that they had set that
  morning, and they were the one to notice. Whoever steers the work is badly placed to see that it drifts.
- **What a receiving repo does.** It gives the signed goals a file that only its owner changes, starts one
  Goal Aligner as a session, and adds the duty to act on its reports to its Lead's definition.

## [open-curriculum-ecosystem] 2026-12-29 — what really needs the owner reaches them while they are away

- **The change.** `roles.md` no longer keeps a decision that only the owner can make on the lane's record
  until their first message. What really needs them now goes on a card while they are away, as the page of
  `start-right` on putting a question says. (The list that the rest waited on went the day after:
  the entry "nobody keeps a list of what waits for the owner".)
- **Why.** The owner asked for it: if they are really needed, and the question has been through the decision
  lenses, they want it as a question that reaches their phone.
- **What a receiving repo does.** It checks that its question tool reaches an owner who is away. If it does
  not, it keeps a notification beside the record.

## [open-curriculum-ecosystem] 2026-12-29 — every Coordinator knows when to write to the owner

- **The change.** The Coordinator's template now holds, for every Coordinator, when a message to the
  owner is due. It stood in the Lead's agent file alone. `roles.md` says that a Coordinator also sends
  the Lead what that template names, and which component always holds for an Implementer.
- **Why.** Coordinators of single lanes sent the owner running comments that he could not use.
- **What a receiving repo does.** It gives each session that speaks to its owner the same rule, in the
  text that the session starts with.

## [open-curriculum-ecosystem] 2026-12-29 — agents finish a job in one go, from a brief checked first

- **The change.** PDR-146 is new: a brief is checked before its agent starts, in place of the agent
  saying its job back, and the agent finishes in one go, or stops and says what the brief lacked. A
  running subagent gets no message but an order to stop. The Coordinator's template says when a
  message to another agent is due.
- **Why.** A message that starts a turn makes its reader go through their whole context again.
- **What a receiving repo does.** It takes the texts of its role definitions and of its page on
  briefs into line.

## [open-curriculum-ecosystem] 2026-12-28 — which tests go

- **The change.** PDR-087 says which tests go: those that remove no risk, those of other systems, and
  redundant ones, once the test that stays has been seen to catch the same fault. Before, a test went
  only when no behaviour lost its only proof.
- **Why.** The human engineer decided it on 2026-12-28. The human engineer agreed to
  the rule for a test that guards people, or what cannot be got back, on 2026-12-30.
- **What a receiving repo does.** It puts the questions into its own testing strategy, and has its
  test reviewer use them.

## [open-curriculum-ecosystem] 2026-12-28 — a test and its code are no longer called one act of design

- **The change.** PDR-087: the definition drops "two halves of one act of design", and gives the
  owner's words: "test driven development is a design methodology that forces proper encapsulation and
  interface design". That a test and its product code land in one commit stands. PDR-038 names the
  skill `reason` as the place of the Decision Lenses, and no longer gives a new rule file as an
  example of a candidate surface. PDR-011 names a change to a skill, or a new check, where it named a
  new rule.
- **Why.** The owner called the earlier thought "an oversimplification" on 2026-12-26. They agreed on
  2026-12-28 that the lenses move from the principles into a skill, to be opened when there is
  something to decide.
- **What a receiving repo does.** It looks for the earlier definition in its own testing texts. It may
  keep the lenses where its agents find them, as long as a page that every agent reads at its start says to use
  them first.

## [open-curriculum-ecosystem] 2026-12-27 — the entry files welcome, and `AGENT.md` is an index by moment

- **The change.** PDR-009 and PDR-124: an entry file may also carry a short welcome.
  `practice-bootstrap.md` and `practice-verification.md` describe a shorter `AGENT.md`: how to begin,
  the commands, and one line for each kind of act with the page to open just before it. PDR-061 is
  removed, at the human engineer's word, and its number is not used again. Its idea that a correction
  reaches at once the page that agents read stands in the start skill, "Working with the human
  engineer".
- **Why.** For the welcome and the index: an agent should meet the people and the purpose first, and
  each page just before the act that it is for. The human engineer agreed to those texts on
  2026-12-27.
- **What a receiving repo does.** It writes a welcome of its own, in its own words, and measures what
  its start loads first.

## [open-curriculum-ecosystem] 2026-12-26 — thirty rules on commits, checks and worktrees are retired

- **The change.** These rules are removed, and what is useful in them stands where the work is done:
  `bot-identity-on-third-party-systems`, `check-singleton-per-window`, `compute-dont-hope`,
  `confident-seats-proceed-and-report`, `continuity-surface-commits-as-orphans`,
  `coordination-branch-rotation`, `dont-break-build-without-fix-plan`,
  `exit-codes-in-band-never-piped`, `hook-policy-substring-discipline`, `lint-after-edit`,
  `local-broken-code-never-leaves`, `never-commit-to-main`, `never-disable-checks`,
  `never-use-git-to-remove-work`, `no-parallel-long-lived-branches`, `no-unbounded-host-load`,
  `no-verify-requires-fresh-authorisation`, `no-warning-toleration`,
  `pr-comments-resolve-and-recheck`, `pre-merge-divergence-analysis`,
  `record-generalisation-moves`, `register-active-areas-at-session-open`,
  `respect-active-agent-claims`, `stage-by-explicit-pathspec`,
  `subagent-practice-core-protection`, `validate-full-target-estate`,
  `validators-must-recompute-not-just-record`, `verify-dont-trust`, `worktree-hygiene`,
  `worktree-residency`.
- **Where it stands now.** Committing, pushing, what a check refuses and how a check is changed: the new
  skill `commit-and-push`, which takes the place of `commit` and `gates`. Lanes and worktrees:
  `set-up-worktree-lane`. The coordination branch: `coordination-fold`. What proves a claim: `reason`.
  Claims: `start-right`. Reviews and the bot: `pr-lifecycle` and the page on the bot.
- **Changed in the same step.** A commit is never undone with a reset, on any branch, and an agent never
  dismisses a review that asks for changes. Claims and other coordination state may be committed with
  field notes, never with code.
- **Why.** The human engineer decided on 2026-12-26 that every rule goes, and that what is useful in it
  moves to skills, taken apart, joined and made better, and not copied.
- **What a receiving repo does.** It removes each rule only once its own texts hold what that rule
  protects.

## [open-curriculum-ecosystem] 2026-12-26 — forty-one rules on code, tests, plans and lasting texts are retired

- **The change.** These rules are removed, and what is useful in them stands where the work is done:
  `closed-shape-design-optionality`, `consolidate-at-second-consumer`,
  `design-from-impact-not-the-cowpath`, `design-values-come-from-the-system`,
  `design-work-for-small-prs`, `documentation-hygiene`, `eef-corpus-grounding`,
  `generator-first-mindset`, `lockfile-rebuild-survivability`, `monitor-branch-touched-files`,
  `no-conditional-tests`, `no-global-state-in-tests`, `no-hedging-vocabulary`,
  `no-moving-targets-in-permanent-docs`, `no-tombstones-for-removed-ideas`,
  `oak-chrome-session-is-metered`, `permanent-doc-is-the-consolidation-record`,
  `plan-body-first-principles-check`, `present-verdicts-not-menus`,
  `production-change-sign-off`, `re-apply-first-question-at-elaboration-boundaries`,
  `read-diagnostic-artefacts-in-full`, `read-nextjs-docs-before-coding`,
  `records-are-technical-not-emotional`, `render-the-reference-before-reproducing`,
  `replace-dont-bridge`, `review-feedback-defaults-to-triage`,
  `schemas-and-ontologies-are-structured-data`, `ship-independent-coordinate-dependent`,
  `sonarqube-mcp-instructions`, `source-curriculum-content-via-api-not-cdn`,
  `source-is-typescript-esm-only`, `strict-validation-at-boundary`, `tdd-for-refactoring`,
  `test-immediate-fails`, `unattended-seats-never-prompt`, `use-built-agent-tools-cli`,
  `use-result-pattern`, `verify-data-supports-shape-before-building`,
  `verify-vendor-call-shapes-at-plan-author-time`, `visual-verdicts-require-rendered-proof`.
- **Where it stands now.** Code and tests: the new skill `write-code` and the testing strategy. Looks:
  `visual-verification` and the page on design tokens. Reviews, classes of change and lasting texts:
  `pr-lifecycle` and `one-home`. The size of a change and what is asked of a plan: `plan`.
  Dependencies: `update-dependencies`. Commands: the reference pages on running commands.
- **Changed in the same step.** PDR-132 points to the page in `plan` that holds the sizes. A question
  that a plan fails is mended by the decision lenses, and goes to the human engineer only where they
  leave it open, where the plan is against their standing word, or where the mend changes what they
  agreed.
- **Why.** The human engineer decided on 2026-12-26 that every rule goes, and that what is useful in it
  moves to skills, taken apart, joined and made better, and not copied.
- **What a receiving repo does.** It removes each rule only once its own texts hold what that rule
  protects.

## [open-curriculum-ecosystem] 2026-12-26 — forty-five rules on skills, learning, sessions and messages are retired

- **The change.** These rules are removed, and what is useful in them stands where the work is done:
  `agent-experience-review-lens`, `agent-state-observable`,
  `agentic-judgment-conserve-by-default`, `capability-landing-decision-procedure`,
  `capture-practice-tool-feedback`, `channel-by-audience-lifetime-and-consumer`,
  `collaboration-is-value-contingent`, `comms-all-channels-watcher`,
  `cross-repo-sessions-run-the-join-ceremony`, `directed-routing-requires-absorption-ack`,
  `directive-file-context-budget`, `downstream-checkout-never-writes-upstream-surfaces`,
  `fleet-design-review-before-expensive-fleets`, `follow-agent-collaboration-practice`,
  `follow-the-practice`, `foreign-board-write-discipline`, `handoff-messages-self-contained`,
  `identify-as-agent-under-shared-credentials`, `important-state-not-in-temp-files`,
  `invoke-code-experts`, `knowledge-preservation-over-fitness-warnings`,
  `linear-mcp-team-and-project-hygiene`, `liveness-heartbeat-cron`,
  `loop-exit-criteria-required`, `new-rule-vs-pdr-clause`, `no-speed-pressure`,
  `one-instance-is-an-observation`, `one-pr-per-leaf-issue`,
  `owner-attention-at-action-moments`, `per-user-memory-is-a-buffer`, `ping-before-escalate`,
  `practice-core-portability`, `pre-execution-code-expert-review-per-loop-cycle`,
  `precedence-is-not-approval`, `read-agent-md`, `read-before-asking`,
  `route-blocks-and-questions-to-coordinator`, `rules-have-no-exceptions`,
  `scope-from-goal-before-approach`, `silence-is-never-liveness`,
  `skill-naming-and-description-quality`, `third-party-skills-require-security-review`,
  `use-agent-comms-log`, `use-monitor-for-event-driven-wake`,
  `watcher-stops-after-three-quiet-periods`.
- **Where it stands now.** Tickets: `ticket-management`. Another Practice, and the repository that a
  fork came from: `inter-practice-collaboration`. Writing guidance: `author-skills`. Learning:
  `field-notes` and `graduate`. A session's start, its questions, handoffs, waits and peers:
  `start-right`, `checkpoint` and `comms-channels`. Fleets and reviewers: the page on roles and agents
  and the reviewer catalogue.
- **Why.** The human engineer decided on 2026-12-26 that every rule goes, and that what is useful in it
  moves to skills, taken apart, joined and made better, and not copied.
- **Changed in the same step.** Leave is got before anything is deleted or published that cannot be got
  back; where a proof shows that nothing is lost, the act is no such deletion. Watchers and heartbeats
  are for a session that direct messages cannot reach. A fleet that
  costs more than the reading of its design still has three to six readers for it; from an estimate of
  100 dollars a step back comes first.
- **What a receiving repo does.** It removes each rule only once its own texts hold what that rule
  protects.

## [open-curriculum-ecosystem] 2026-12-26 — nine rules and one decision record are retired

- **The change.** The rules `deletions-never-ride-a-push`, `sha-prefix-in-collaboration-content`,
  `markdown-code-blocks-must-have-language`, `field-notes-always-active`, `agents-default-no-gender`,
  `register-identity-on-thread-join`, `apply-architectural-principles`,
  `follow-collaboration-practice` and `executive-memory-drift-capture` are removed.
  PDR-114 is removed: the Practice does not tell agents whether or not to follow a skill.
  PDR-061 has a note: the pronoun default stands in the entry files, and no longer in a rule file.
- **Why.** The human engineer agreed on 2026-12-25 to the removal of the first six, and decided on
  2026-12-26 that every rule goes and that what is useful in it moves to skills. A program refuses
  what the first and third forbid, and the secret scan's refusal says how a commit id is written. The
  entry files hold the duty to write field notes and the default on pronouns. The commit skill and the
  page on claims and identity hold the identity row. The last three repeated other texts:
  `principles.md`, `AGENT.md` and `user-collaboration.md` hold what two of them said, and the
  field-notes skill now says when a note carries the executive-plane tag, and why.
- **What a receiving repo does.** It removes each rule only once its own checks and texts hold what
  that rule protects.

## [open-curriculum-ecosystem] 2026-12-26 — the entry files carry a few texts, and a row's name is always written

- **The change.** PDR-009 and PDR-124: an entry file may carry, beside its pointer, the few short
  texts that every agent needs at every start. PDR-027 and PDR-029: the additive-identity rule may
  stand at the steps that write a row, and `agent_name` is always written.
  `practice-verification.md`, the directive `agent-collaboration` and four rules name the new places.
- **Why.** Rules give way to skills, checks and a few short texts. What a pointer names is not loaded
  with it, and most agents never opened the rule files. The human engineer agreed to the notes on
  2026-12-25.
- **What a receiving repo does.** Adopt the four notes together with its own entry files, its commit
  skill and its page on identity. It removes no rule file before the words that replace it stand.

## [open-curriculum-ecosystem] 2026-12-26 — PDR-018 says which agreement starts work

- **The change.** The entry of 2026-12-24 in PDR-018 is corrected. An agreed vision or initiative
  starts no work. Upkeep that restores a criterion rests on the agreement to the strategic plan that
  holds it. Upkeep of a thing in use goes ahead without an agreement only where it answers a critical
  advisory or is no larger than one work plan.
- **Why.** The entry said that an agreed initiative was enough for some upkeep, and the host's check
  refuses that.
- **What a receiving repo does.** Adopt the entry as it now stands, if it adopted the earlier one.

## [open-curriculum-ecosystem] 2026-12-26 — letters and experience files are private

- **The change.** `practice.md` and `practice-verification.md` no longer name a folder for
  experience files in the repository. The files of `.agent/experience/` are removed from it, and
  letters and experience files are kept in the private records of the project.
- **Why.** They tell what work was like for an agent and for the people it worked with, and a
  public repository is no place for that.
- **What a receiving repo does.** Where it is public, it copies its files to a private place,
  proves the copy, and only then removes them. Its checkpoint skill says that they are
  kept in the project's private records, and names no private repository. A lesson taken from such
  a file is stated afresh, with nothing private in it.

## [open-curriculum-ecosystem] 2026-12-26 — PDR-065 agrees with the shorter start

- **The change.** PDR-065 has a dated line: in its Mode A, a session reads in full what the host's
  session-start workflow loads, and each other page of the foundation set at the moment that the
  workflow names.
- **Why.** The skill `start-right` starts so since 2026-12-25, and the record still said that the
  whole set is read at the start.
- **What a receiving repo does.** Adopt the line together with the shorter start.

## [open-curriculum-ecosystem] 2026-12-25 — no page between the field notes and a lesson's home

- **The change.** The short lessons page, `.agent/memory/active/distilled.md`, is removed. A lesson
  goes from the field notes to the text or check that is open when it matters, and then its note
  goes. A lesson with no home yet stays in the field notes, and each pass of `graduate` decides it
  again. PDR-011, PDR-024 and PDR-046 say the same. The other decision records that named the page
  as a present step no longer do.
- **Why.** A page of lessons beside the skills made a second source of best practice.
- **What a receiving repo does.** Where it has such a page, it first decides each entry: into its
  home, dropped with the reason, or back into the field notes with a line that says what it waits
  for. Then it deletes the page and every pointer to it. It never deletes a page that still holds a
  lesson.

## [open-curriculum-ecosystem] 2026-12-25 — how long a subagent runs, and who drops a request

- **The change.** `roles.md`: a subagent does not run for more than 30 minutes or two compactions,
  whichever comes first. The Intake role gives each new request a place in the order of work, whole,
  and only the owner decides that it is not done.
- **Why.** The first is the owner's guidance of 2026-12-25, given after a subagent had run for more
  than three hours and its late work could not be trusted. The second follows from the owner's word
  of the same day: "Things I ask for once should also be done". An agent could until now refuse a
  request with a reason of its own.
- **What a receiving repo does.** Adopt both. The 30 minutes are one owner's figure: a receiving
  repo's own owner may set another.

## [open-curriculum-ecosystem] 2026-12-25 — a session starts with two directives

- **The change.** The skill `start-right` loads `AGENT.md` and `principles.md` in place of ten files,
  and names the moment for each other page. `practice.md`, `practice-bootstrap.md` and the rule
  `field-notes-always-active` follow it: the field notes and the distilled lessons are searched when
  needed, and not read at the start.
- **Why.** The owner agreed to a shorter start if no task went worse with it. A trial saw no loss in
  four tasks, and its starts were about 71,000 tokens lighter. It could show a gross loss only.
- **What a receiving repo does.** Adopt the texts together with its skill for starting a session.

## [open-curriculum-ecosystem] 2026-12-25 — every experiment's design is reviewed, then signed

- **The change.** The rule `fleet-design-review-before-expensive-fleets`: a fleet that is an
  experiment has its design reviewed and signed, as the skill `experiment` says, before any leg runs,
  a pilot leg included. Below the project's limit for asking, the Coordinator who holds the work
  prices a fleet.
- **Why.** The owner, 2026-12-25, chose that cost sends an experiment to them only from that limit
  up. Below it, unless it is the owner's for another reason, a Coordinator signs, after somebody who
  did not write the design has reviewed it, and the owner is told what ran and what it showed.
- **What a receiving repo does.** Adopt the text, or have its own owner say who signs an experiment.

## [open-curriculum-ecosystem] 2026-12-25 — six decision records agree with what already stands

- **The change.** PDR-036, PDR-038 and PDR-081: a pending candidate waits for a clear answer from
  the decision lenses or for the owner's direction, never for a count of instances alone. PDR-064:
  the text on closing a session says which words are the owner's and which are ours. PDR-082 and the
  rule `collaboration-is-value-contingent` no longer name a timed sweep of messages. PDR-087: an
  audit-shaped test is rewritten, and deleted only where no behaviour loses its only proof.
- **Why.** In PDR-064 a method of ours stood as if it were the owner's ruling; no duty changes there.
  Each of the others contradicted a rule or a practice that already stands. PDR-087 keeps no
  amendment log, so this entry is the record of its change.
- **What a receiving repo does.** Adopt the texts. The state line that each of two agents sends
  during a long turn stays.

## [open-curriculum-ecosystem] 2026-12-25 — field notes hold observations, not patterns

- **The change.** `practice-bootstrap.md`: in the structure of a field-notes entry, the heading
  "Patterns to Remember" is now "Observations".
- **Why.** The rule `one-instance-is-an-observation` names no pattern below three independent cases,
  and one session's notes seldom hold three.
- **What a receiving repo does.** Use the new heading for new entries. Older entries keep theirs, and
  whatever gathers lessons by heading reads both.

## [open-curriculum-ecosystem] 2026-12-25 — a wait for one command, no count as a trigger, and whose words a closeout holds

- **The change.** The rule `use-monitor-for-event-driven-wake`: an agent that waits only for one
  command to end may let its host tell it, with no monitor. The rule
  `executive-memory-drift-capture`: a pending lesson no longer waits for a second instance.
  `roles.md`: the text on closing a lane says which words are the owner's and which are ours.
- **Why.** The first is the owner's answer of 2026-12-25. The second brings the text into line with
  the rule `one-instance-is-an-observation`, as PDR-014 already is. The third changes no duty: a
  method of ours stood as if it were the owner's ruling.
- **What a receiving repo does.** Adopt the text. Whatever changes while it is watched stays on a
  monitor, and no script does the watching.

## [open-curriculum-ecosystem] 2026-12-25 — a routed finding goes into the plan that will do the work

- **The change.** PDR-140, §Decision clause 1: a review finding routed to a plan is written in the
  plan that will do the work, and in a ledger only where an older plan still has one. PDR-132 no
  longer names `start-right` among the places that point to it, since that skill dropped the pointer.
- **Why.** A plan under the planning ontology has no ledger, so the old text sent the finding to a
  place that is not there.
- **What a receiving repo does.** Adopt both texts. Where its plans still keep a ledger, nothing
  changes. The review budgets and the bar for a cure stay as they were.

## [open-curriculum-ecosystem] 2026-12-25 — a directive may be edited below 70% of the context

- **The change.** PDR-052 and the rule `directive-file-context-budget`: an agent that may edit a
  directive does so while its context is below 70%, no longer below 30%. PDR-065 and PDR-124 now
  name the limit without its figure.
- **Why.** The owner, 2026-12-25: "The 30% rule is old and no longer applicable, agent behaviour has
  changed for the better since then, and our instruction load has increased, under 70% is probably a
  better fit these days". It is a judgement, not a measurement.
- **What stays.** Who may edit a directive; reading it whole first; directives last in a
  consolidation pass; a reading taken just before; and, at the limit or above, the edit waits for the
  next compaction while the seat goes on with other work.
- **What a receiving repo does.** Adopt the figure, or have its own owner set one.

## [open-curriculum-ecosystem] 2026-12-25 — a pending lesson waits for a clear answer, not for a count

- **The change.** PDR-014, §Routing decision step 7: a pending entry no longer waits for a second or
  third instance. Each consolidation pass asks whether the decision lenses now give a clear answer.
- **Why.** The step contradicted the rule `one-instance-is-an-observation`, and held back a cure that
  was already clear until the fault came again.
- **What a receiving repo does.** Adopt the text. Claims about how often something happens still need
  the instances that the rule asks for.

## [open-curriculum-ecosystem] 2026-12-24 — which spending is the owner's to decide

- **The change.** `roles.md` §Owner: the spending that is the owner's to decide is what reaches the
  project's own limit for asking, and no longer every spend. The skill `experiment` says who signs a
  trial below that limit.
- **Why.** The owner, 2026-12-23, would rather useful work continued than got stuck on small
  questions.
- **What a receiving repo does.** Adopt the line, and write down where its own project keeps the
  limit for asking. Until one is written down, every spend stays the owner's to decide. Its rule on
  the design review of expensive fleets follows: below the limit, whoever signs for the work prices
  the fleet.

## [open-curriculum-ecosystem] 2026-12-24 — the commit queue is for a host whose agents share one index

- **The change.** PDR-026, 029, 054, 059, 063, 064, 077 and 082 each take a dated note: the commit
  queue, the commit window and the check `verify-staged` are for a host whose agents share one git
  index, and are not used where each agent commits in a worktree of its own. PDR-026 says that each
  lane commits in its own worktree. PDR-082 no longer makes the queue's entries mandatory at n=2.
  `practice-verification.md` and `practice.md` no longer list the queue.
- **Why.** In this host no commit is made in the primary checkout, so the queue had nothing left to
  put in order. The human engineer approved the notes, and the words that go in PDR-026 and PDR-082,
  on 2026-12-24. The other edits follow from them.
- **What a receiving repo does.** Where its agents share one index, keep the queue. Where each
  commits in a worktree of its own, adopt the notes; it needs no queue.

## [open-curriculum-ecosystem] 2026-12-24 — the Core speaks of one way of planning

- **The change.** `practice.md` and `practice-bootstrap.md` no longer describe the older layers and
  lanes of plans; the host's planning skill says which kinds there are. PDR-121 says once, for every
  record, what a lane, a promotion trigger or a row for work in the pending-graduations register
  means in a host with a planning ontology, and PDR-060 what stands in place of a tooling backlog.
- **Why.** Records sent work to folders and lists that such a host does not have.
- **What a receiving repo does.** Adopt the text. A repo without a planning ontology keeps its lanes:
  the entry in PDR-121 does not speak to it.

## [open-curriculum-ecosystem] 2026-12-24 — a specialist's companion skill is optional

- **The change.** PDR-010: a domain specialist needs a reviewer and a situational rule. A companion
  skill is optional: it is added only where the domain's guidance cannot sit in the specialist. One
  specialist may both guide and review, which was forbidden before. What is forbidden now is one
  call that both advises on a piece of work and reviews it: the review is always a fresh call.
  PDR-024, PDR-035 and `practice-verification.md` follow.
- **Why.** The same domain stood in two places that had to be kept in step, and this repository had
  already dropped its companion skills. The human engineer approved the change on 2026-12-24.
- **What a receiving repo does.** Adopt the text of the three records and of
  `practice-verification.md`, and mend its own texts that require a companion skill or forbid one
  specialist to guide and review. Before it drops a companion skill, it moves any guidance it still
  needs into the specialist, which may be set to review only. A skill stays where the working agent
  needs that guidance in its own context. One page may now both guide and judge, so a mistake in it
  can pass both: the review must be a fresh call.

## [open-curriculum-ecosystem] 2026-12-24 — a silent Lead Coordinator, and two facts in `roles.md`

- **The change.** `roles.md` §Routing: where the Lead Coordinator stops answering, a session that
  waits for it may tell the owner so, once, after it has written again, has had no answer for a
  quarter of an hour, and has nothing else to do. This replaces a Coordinator putting its own
  questions to the owner while the Lead is silent. §Implementer: where nobody can answer an
  Implementer's reading of its work plan, two components of the sub-agents' texts say when it goes
  on, and what reviews are added. An adjudicator writes no file. The host's hooks and CI run the
  gates, and a seat does not run them by hand beside those. PDR-003 and the rules
  `subagent-practice-core-protection`, `route-blocks-and-questions-to-coordinator` (renamed from
  `route-blocks-and-questions-to-director`) and `unattended-seats-never-prompt` name the
  Coordinator, and the Lead where it matters, in place of the Director. `ping-before-escalate` says
  when the owner may be told that the Lead itself is silent. A block or a question goes to the
  Coordinator by direct message where one reaches it, and by directed comms event where not.
- **Why.** The first two are the owner's choices of 2026-12-24. The next two bring the page into
  line with the adjudicator's definition, which gives it no tool that writes, and with `AGENT.md` on
  the gates.
  The Coordinator's name follows from the entry below. The direct message follows from the owner's
  direction of 2026-09-13 on choosing a channel, which the rule
  `channel-by-audience-lifetime-and-consumer` holds.
- **What a receiving repo does.** Adopt the texts, with the two components that `roles.md`
  §Implementer names, and check the sentence on gates against its own hooks and CI.

## [open-curriculum-ecosystem] 2026-12-24 — the Coordinator's entry replaces the Director's

- **The change.** `roles.md` defines a Coordinator, one for each lane, in place of the Director, and
  a Lead Coordinator as its variant where several run. The delivery lead goes: its plan, its checks
  and its pull requests are the Coordinator's. The slice Director goes too, and PDR-064 marks its
  slice-scoped transfer as not in use. §Routing says how questions reach the owner through
  the Lead, and what keeps two Coordinators from editing one foundational file at once. PDR-144
  clauses 1 and 6 follow, and so do the texts that named the delivery lead or a single interface to
  the owner. PDR-064 names the Coordinator as the seat handed over, and says when a Coordinator's
  session may close: when its own lane's records are merged and, where there is a Lead Coordinator,
  the Lead has reviewed the closeout critically and signed it off. How to read "the Director" in a
  text not yet changed is at the end of §Coordinator.
- **Why.** Several Coordinators now work side by side, which a contract for one Director did not
  allow for. The owner, 2026-12-23, approved dropping the delivery lead and defining no Director,
  and on 2026-12-24 ruled that a Coordinator can close its own lane, with the Lead's sign-off where
  there is one.
- **What a receiving repo does.** Adopt `roles.md`, PDR-064 and PDR-144, and mend its own texts that
  name a delivery lead or a single owner-interface.

## [open-curriculum-ecosystem] 2026-12-24 — a second consumer makes a refactor due, and is not required

- **The change.** PDR-135 §Admission and placement test: a second independent production consumer
  makes a move to a more general home due, and code may be factored out at any time, on its design
  merits. Its losing conditions no longer name the absence of independent reuse. PDR-058 §Surface 2
  and its non-goals, the rules `consolidate-at-second-consumer` and
  `closed-shape-design-optionality`, and the directive `principles` say the same.
- **Why.** The texts told an agent to inline or keep local whatever had one consumer, whatever the
  merits of the design. The owner approved the principle, and that the other texts be brought into
  line with it.
- **What a receiving repo does.** Adopt the two records' text, the two rules and the principle.

## [open-curriculum-ecosystem] 2026-12-24 — a session commits and pushes its own notes

- **The change.** PDR-011: session-handoff commits and pushes what makes the session's own work and
  records safe. The rule `continuity-surface-commits-as-orphans`: a closing agent no longer leaves
  its notes uncommitted for a follow-on agent; only the owner's word to do no git act does that. The
  rule `handoff-messages-self-contained` and the directive `continuity-practice` follow. The notes
  still go in a commit of their own, and no handover pull request is made.
- **Why.** The owner, 2026-12-07: "uncommitted work is not safe". He agreed to the change on
  2026-12-24.
- **What a receiving repo does.** Adopt PDR-011's entry and corrected sentence, and the text of the
  two rules and the directive.

## [open-curriculum-ecosystem] 2026-12-24 — a decision record is corrected in place, and a tiered plan is replaced

- **The change.** PDR-134 and the rule `documentation-hygiene`: a decision record's body states the
  decision as it stands now, and each change adds a dated entry; one that is wholly replaced stays,
  marked with its successor. PDR-134 and the rules `re-apply-first-question-at-elaboration-boundaries`
  and `fleet-design-review-before-expensive-fleets`: a plan that a planning ontology governs is
  replaced, with no dated note. PDR-018 says which plans its entry of 2026-07-23 holds of.
- **Why.** Two rules contradicted each other on how a decision record changes, and such a plan states
  current intent alone.
- **What a receiving repo does.** Adopt the text on decision records. Adopt the text on plans if it
  has a planning ontology.

## [open-curriculum-ecosystem] 2026-12-23 — a fresh adjudicator settles a pair on which others differ

- **The change.** `roles.md` §Reviewer, Tier: where any of the adjudicators on the same pairs differ
  on one, a fresh adjudicator who has not seen their verdicts settles it.
- **Why.** The entry asked for several adjudicators in place of a frontier one, and did not say what
  happens when they disagree.
- **What a receiving repo does.** Adopt the sentence.

## [open-curriculum-ecosystem] 2026-12-23 — the Director may run the merge of a finished pull request

- **The change.** PDR-144 clause 6 and `roles.md` §Director: beside editing the foundational
  documents, writing its own records and looking things up, the Director may run the host's own
  merge command once for a finished pull request. Every other commit, push, merge and gate stays
  with a delegate.
- **Why.** The owner, 2026-12-23, asked whether Coordinators may run it themselves: "Yes, that
  command only". A delegate that waits for the checks holds its whole context, and loads it again
  afterwards.
- **What a receiving repo does.** Adopt clause 6 and the Director's contract if it has a merge
  command that waits for the checks and refuses when one fails. If it has none, a delegate merges.

## [open-curriculum-ecosystem] 2026-12-23 — a coordination branch only when needed, and the identity row with the records

- **The change.** The rule `coordination-branch-rotation`: the branch sits in a worktree of its own,
  the primary checkout stays on the default branch, and a fold cuts no successor; the next branch is
  cut when a session has records and no branch of work to put them on. The rules
  `no-parallel-long-lived-branches` and `worktree-hygiene` follow it: the first no longer asks for a
  branch cut from the tip to carry a fold, which lands by its own pull request. The rule
  `register-identity-on-thread-join`, PDR-027 and PDR-029: the identity row goes with a session's
  first records commit, and a session whose work has no thread writes none. The rule
  `use-agent-comms-log` no longer asks for a current identity row before the first edit.
- **Why.** The owner, 2026-12-11, moved the coordination branch out of the primary checkout, and on
  2026-12-23 agreed to the rest. A branch was cut at every fold, and a tracked file changed by every
  session, whether or not there was anything to record.
- **What a receiving repo does.** Adopt PDR-027 and PDR-029, and the text of those four rules and
  of `use-agent-comms-log`.

## [open-curriculum-ecosystem] 2026-12-23 — a repository may close its patterns folder

- **The change.** PDR-014 §Routing decision, step 1: a new lesson goes to the skill, role template,
  check or code that is open when it matters, and to the host's pattern surface only where the host
  keeps it open. The rules `new-rule-vs-pdr-clause`, `no-warning-toleration`,
  `per-user-memory-is-a-buffer` and `read-before-asking`, and the directive `continuity-practice`, no longer send new lessons to
  patterns, because this repository has closed its own folder to new ones.
- **Why.** The owner, 2026-12-23, approved closing this repository's folder.
- **What a receiving repo does.** Adopt PDR-014. Decide whether its own pattern surface is open, and
  adopt the text of the rules and the directive only if it closes it.

## [open-curriculum-ecosystem] 2026-12-22 — planners start from the planning ontology

- **The change.** `.agent/sub-agents/roles.md`: §Planner names the planning ontology as its craft,
  read whole before a tier is chosen, and §Terms takes the plan tiers from it, no longer from
  PDR-121. The ontology is a draft, held in the plan skill's references.
- **Why.** The owner, 2026-12-22: "the planner role and subagent should include a link to that
  ontology, even if it is a draft". A planner that had not met it wrote a theme as a strategic
  choice.
- **What a receiving repo does.** Adopt the roles text with the plan skill and its reference, and
  point its planner definition at the reference.

## [open-curriculum-ecosystem] 2026-12-22 — the two circumstances in which an agent deletes a remote branch

- **The change.** The rules `worktree-hygiene` and `deletions-never-ride-a-push`: an agent deletes a
  remote branch only when its content is already in the default branch, or when it is explicitly
  abandoned, which means that somebody with the standing to abandon it has said so in a place that
  can be cited.
- **Why.** The owner, 2026-12-22, set the two circumstances. The rule had let an agent delete a
  branch on its own judgement that it was not wanted.
- **What a receiving repo does.** Adopt the text of both rules.

## [open-curriculum-ecosystem] 2026-12-22 — machinery calculates, agents judge

- **The change.** `principles.md` §First Question gains the principle. PDR-122 invariant 1 and the
  rule `agentic-judgment-conserve-by-default` bind in both directions: an agent computes no
  aggregate, and code stands in for no judgement. PDR-029 keeps the markdown step as the form in
  which a tripwire fires, and gives what the step calculates to a tool.
- **Why.** The owner, 2026-12-22: "Agents don't calculate, machinery doesn't make judgements". The
  texts held the first half and implied the second.
- **What a receiving repo does.** Adopt the text of all four.

## [open-curriculum-ecosystem] 2026-12-22 — a handover by direct message, and an upstream closed again

- **The change.** PDR-064: where the successor is live and every live seat can be messaged
  directly, both moments of a handover are direct messages and count the same. `.agent/sub-agents/roles.md`: a Director's main
  session starts with its definition where its platform allows. The rule
  `downstream-checkout-never-writes-upstream-surfaces` says that the ban on writing to this host's
  upstream repositories is in force.
- **Why.** The owner, 2026-12-22, made the comms watcher optional where sessions message each other
  directly, so a broadcast could wait for a reader it does not have. The owner, 2026-12-19, moved
  all work to the fork; the rule still said that the ban was lifted.
- **What a receiving repo does.** Adopt PDR-064 and the roles text. In the rule, state its own
  upstream's position.

## [open-curriculum-ecosystem] 2026-12-22 — the Director looks things up, and direct messages replace the watcher

- **The change.** `.agent/sub-agents/roles.md` §Director and PDR-144 clause 6: the Director looks
  things up itself, with searches and read-only commands; commits, pushes, merges, gates and other
  edits stay a delegate's. PDR-078 §4 and PDR-082: no comms watcher and no heartbeat are needed
  while every live seat can be messaged directly, and both are armed when one joins that cannot be.
- **Why.** The owner approved it on 2026-12-22. A Director had to start an agent to read one status
  line, and was told to arm processes whose work direct messages already did.
- **What a receiving repo does.** Adopt the text, and name the read-only commands in its
  coordinator definition.

## [open-curriculum-ecosystem] 2026-12-22 — `frontier` is the most capable model the host uses

- **The change.** `.agent/sub-agents/roles.md` §Terms: `frontier` is the most capable model the
  host uses, no longer the most capable available. A host's map may give `frontier` and `strong`
  the same model.
- **Why.** The owner, 2026-12-22: "In the cases where we decided to use Fable I now want to use
  Opus, with no version specifier so that it uses latest." On Claude, this host's `frontier` is
  now `opus`, as its `strong` is.
- **What a receiving repo does.** Adopt the text. Its tier map stays its own choice.

## [open-curriculum-ecosystem] 2026-12-22 — who edits the foundational documents

- **The change.** PDR-003 §Decision: only the Director edits the foundational documents or, where
  none runs, a solo session with the owner's permission; a sub-agent still edits none of them.
  PDR-144 clause 6 and `.agent/sub-agents/roles.md` say what work the Director does itself: those
  edits, and its own checkpoint, handoff and session records. An edit that only records a ruling
  of the owner's, or corrects a fact, has the owner's consent and is listed to the owner after it
  merges. PDR-003's set names the canonical rules and the roles file. PDR-104 follows, and the
  label "owner-edited foundations" becomes "protected foundations".
- **Why.** The owner, 2026-12-22: "only the Coordinator can edit Practice Core files, or a solo
  session with permission"; and "the coordinator must be able to run their own checkpoints".
- **What a receiving repo does.** Adopt the text, add `.agent/sub-agents/roles.md` to the files its
  protection rule covers, and give its coordinator definition the means to edit them.

## [open-curriculum-ecosystem] 2026-12-21 — schemas and ontologies are structured data

- **The change.** PDR-145: a schema or ontology (a closed vocabulary, a set of entities and
  relations, the shape of a record) is defined in a structured data file a program parses and
  validates against, and prose only explains it and links to it. The role ontology and the events
  ontology are data under `.agent/`, linked through the closed list of roles in
  `.agent/sub-agents/roles.md`. A core rule, `schemas-and-ontologies-are-structured-data`, puts it
  into practice.
- **Why.** The owner, 2026-12-21: "all schemas and ontologies must be structured data throughout
  the project repos, for all work, they must never be prose".
- **What a receiving repo does.** Adopt the record and the rule, in every repository of a project
  that works by the Practice, whether or not the Practice is installed there; a definition it holds
  only as prose is brought to data as a step of a plan, and is never left as prose.

## [open-curriculum-ecosystem] 2026-12-20 — who starts an agent

- **The change.** `roles.md` §Terms says who starts an agent. On one computer the Director
  starts every working seat and every check, so that it sees them, and a seat there that wants one
  asks it. Any seat may start a Cricket suite or a runner for a job card: under §Terms, Depth, a
  subagent may start those, which start none, so no agent runs more than three layers deep. A
  session with no Director on its computer starts what it wants itself; the Director, or a session
  with none, runs a workflow. The role fields and the delegate templates follow; the delegates
  hold the Agent tool for runners and Cricket suites only, a limit their prompts state.
- **Why.** The owner, 2026-12-20, on keeping agents visible: an agent that wants a reviewer
  passes the request to the coordinator, "That way we only have two layers of agents and the
  coordinator can see everything. Everyone is allowed to start job card agents"; and "Cricket
  suites may also be started by anyone".
- **What a receiving repo does.** Adopt the text; where its roster, skills or workflows start
  agents otherwise, align them with §Checks.

## [open-curriculum-ecosystem] 2026-12-20 — the roles move beside the agent definitions

- **The change.** `practice-roles.md` moves out of this folder to `.agent/sub-agents/roles.md`,
  beside the agent definitions that instantiate its roles, and is named `roles.md`. It stays a
  member of the Core package, the one member kept outside this folder, travels at that path and
  is held to the Core's boundary contract. The package lists in `README.md`, `index.md`,
  `practice.md`, `practice-lineage.md`, `practice-bootstrap.md` and `practice-verification.md`,
  and PDR-144, say so; every Core reference to it is code-formatted text. The Practice Box carries
  it as `incoming/roles.md`. The gates that hold the Core to its portability rule read the Core as
  one module defines it, the folder and the roles file, and the write-time doctrine blocks scope
  the file with the Core.
- **Why.** The owner's decision of 2026-12-20, that everything related to roles and subagents is
  brought into one place, `.agent/sub-agents/`.
- **What a receiving repo does.** Move its `practice-roles.md` to `sub-agents/roles.md` under its
  agent-artefact surface, repoint every reference to it, and extend its Core-portability check to
  that file.

## [open-curriculum-ecosystem] 2026-12-20 — perspectives as components; the reviewer on `strong`

- **The change.** `practice-roles.md` §Checks defines a perspective (a question, a standpoint, what
  the reader is given and withheld, and the faults it is aimed at), written once as a component the
  reviewer reads when a brief names it. Each reader of a review takes a different perspective and a
  brief that gives only what its perspective lists; a review set of work, a plain fix apart, covers
  at least `impact`, `built` and `goal`. The Reviewer's tier is `strong` by default, or `frontier`
  where a brief starts it there; the adjudicator stays on `frontier` where available, with several
  `strong` adjudicators from different framings where not. The reviewer runs at medium effort, the
  effort at which the project's measured readers ran on Claude. Codex keeps `high`, which its
  validator requires of every agent without an effort in its name.
- **Why.** The owner's direction of 2026-12-20: "Make Opus the default reviewer. Make perspectives
  a component in the reviewer." In the project's reviews, readers given one brief shared its frame
  and missed framing faults that readers given another brief caught; in two replayed reviews, nine
  strong readers matched seven frontier readers at about 0.6 of the cost; and per high-impact
  finding a goal reader on the frontier tier cost about twice one on the strong tier. The owner's
  test of five strong readers from different perspectives against two
  frontier readers comes next.
- **What a receiving repository does:** write its perspectives as components its reviewer reads, give
  each reader a brief holding only what its perspective lists, keep a table of reviews that sets
  readers by impact and tier, and set its reviewer's capability to `strong`.

## [open-curriculum-ecosystem] 2026-12-20 — the roles, defined in one Core file

- **The change.** `practice-roles.md` joins the Core package. It defines every role once: owner,
  Director (also called the coordinator), planner, delivery lead, Implementer and builder,
  runner, reviewer and adjudicator, and intake, each with what it is for, owns, does not do,
  starts, checks, hands back and hands off, and its capability tier, all written in one role
  ontology; with shared sections on checks, routing, briefs, handoff, lanes and every seat, and
  the relationship between a role and an agent definition. The Director's method moves to
  `start-right`'s Director craft reference. PDR-144 records the decision and supersedes
  PDR-071, PDR-074, PDR-075, PDR-083 and PDR-117, whose live clauses the file now holds.
  `index.md`, `README.md`, `practice.md`, `practice-lineage.md`, `practice-verification.md`,
  `practice-bootstrap.md` and PDR-007 name the file; PDR-064, PDR-121 and PDR-127 point to it,
  and PDR-015, PDR-063, PDR-064, PDR-072, PDR-073, PDR-077, PDR-078, PDR-081, PDR-082 and
  PDR-084 cite it for the roles they name.
- **Why.** The owner's direction of 2026-12-20: one source of truth for the roles, in the
  Practice.
- **What a receiving repository does:** take the file with the package, and have its agent
  definitions, skills and rules cite it for any role they concern.

## [oak-open-curriculum-ecosystem] 2026-12-08 — one session-entry skill, `start-right`

- **The change.** The reference instance joined `start-right-team`, `start-right-thorough`
  and the grounding they shared into one skill, `start-right`, on 2026-12-06; its cases
  are reference files the core routes to. `practice-bootstrap.md`, `practice.md`,
  `practice-lineage.md`, `practice-verification.md` and PDR-024, PDR-026, PDR-029, PDR-063,
  PDR-064, PDR-066, PDR-074, PDR-075, PDR-077, PDR-082, PDR-117, PDR-132 and PDR-141 name
  `start-right`. That change was made on 2026-12-06 without an entry here; this is it.
  On 2026-12-08 PDR-063 and PDR-066 were pointed at the present home of what they cite,
  and PDR-077 and PDR-082 gained dated notes.
- **Why.** The owner's ruling of 2026-12-04: "One skill, cases in references".
- **What stays.** Dated entries here, the 2026-12-02 entry among them, keep the skill names
  they were written with. That entry's advice to a receiving repository names
  `start-right-team`; the entry skill is now `start-right`.

## [oak-open-curriculum-ecosystem] 2026-12-04 — a carried markdown file's links are re-pointed

- **The change.** PDR-051 said a skill's supporting files are copied bytewise into each
  adapter. A markdown file's relative links are now re-pointed so each resolves from the
  adapter's directory; every other byte, and every non-markdown file, is copied as it is.
- **Why.** A carried reference sits at a different depth from its canonical, so a relative
  link written for the canonical resolved nowhere in the copy a session reads. The owner
  approved the wording on 2026-12-04.
- **What a receiving repository does:** a generator that carries supporting files re-points
  their links, and its check recomputes the same content.

## [oak-open-curriculum-ecosystem] 2026-12-04 — the exercised platforms are Claude Code and Codex

- **The change.** The Core's present-tense examples of adapter directories and entry-point
  files name Claude Code and Codex: `practice.md`, `practice-verification.md` and PDR-009's
  Context and Layer 2, with an entry in its amendment log. PDR-027's seed precedence names
  the Claude and Codex seed variables only, and PDR-029's platform parity no longer asks
  for a Cursor adapter; each carries a dated amendment.
- **Why.** The owner's ruling of 2026-12-04:
  "We should reduce the target platforms to cover Claude and Codex, and in both cases we should use the full text not pointers."
  "I am happy with the removal of cursor and Gemini files, if they follow the standards it will all still work."
  "most agents will pick up the .agents/skills or the .claude/skills versions, so we change the wording to something like Claude Code and Codex explicitly, and other standards compliant agent harnesses."
- **What stays.** The canonical-first architecture, and the cross-tool skill alias that a
  standards-compliant harness reads (PDR-051). Dated entries and amendment notes keep the
  platform names they were written with.
- **What a receiving repository does:** nothing beyond taking the text. Its own platform set
  is its own decision.

## [oak-open-curriculum-ecosystem] 2026-12-04 — a skill adapter carries its canonical body

- **The change.** A skill's platform adapter is a generated copy of the canonical skill's
  body, compared with it by a check, where it was a one-line pointer. PDR-009 states it in
  Layer 2 and its amendment log; PDR-051's clause on adapter bodies is amended with it.
  `practice.md`, `practice-bootstrap.md` and `practice-verification.md` say the same.
- **Why.** A session asked for a skill often did not open the pointed-to text, and a
  compaction put back only the pointer. The owner's ruling of 2026-12-04 is quoted in the
  amendment.
- **What stays.** The canonical file is the skill's one home, and an edit happens there.
  Rules, commands and sub-agent adapters are unchanged.

## [oak-open-curriculum-ecosystem] 2026-12-03 — the graduation skill is named `graduate`

- **One name.** The skill that graduates accumulated knowledge into durable homes was
  `consolidate-docs`. It is `graduate`, at `.agent/skills/knowledge/graduate/`, by the owner's
  rulings of 2026-12-02 on the knowledge-loop skill names, with "Core change now, per rename".
  The Core's present-tense references now use the name: `practice.md`, `practice-bootstrap.md`
  (its skill table also gives the new path), `practice-lineage.md`, `practice-verification.md`
  and decision records 011, 014, 024, 026, 027, 032, 036, 038, 039, 042, 052, 099, 122 and 127.
- **What keeps the old name.** Dated entries in this changelog, dated amendment notes in
  PDR-026, the old command name PDR-029 gives as an example, the attribution of the quotation
  in PDR-042, and the wording PDR-104 reconciled, quoted as it stood. They record what was
  true when written. A search for the old name must ignore case: three references began
  a sentence or a table cell with a capital letter.
- **Section and step numbers are unchanged here.** Some records cite a numbered step or
  section of the skill. This change renames the skill and does not re-verify those numbers.
- **What a receiving repository does:** if it has renamed its own graduation skill, nothing
  beyond taking the text. If its skill is still called `consolidate-docs`, it either renames the
  skill or reads `graduate` in the Core as that skill; the contract the Core states is the
  workflow, and the name is the host's.

## [oak-open-curriculum-ecosystem] 2026-12-03 — the artefact map drops the prompts directory

- **One row removed.** `practice.md` §Artefact Map listed `.agent/prompts/` as a local
  adaptation of this repository: domain-specific handover prompts. The owner, 2026-12-03:
  "I would be entirely happy if after the next turn we did not have a prompts directory any
  more". The directory is removed here and the row with it. Session entry is carried by
  skills, plans and the continuity surfaces, which the map already lists.
- **One pointer moved.** PDR-064 §Director-session closeout obligations named the host's
  team-session-opener surface as the clause's operational home. Here that surface was a
  prompt, now removed; the clause's operational home is the team-start skill's closeout
  contract, and the record says so. The portable contract is unchanged.
- **What a receiving repository does:** nothing. The row described a local adaptation and
  was never a Practice requirement. A repository that keeps its own prompt directory keeps
  its own row.

## [oak-open-curriculum-ecosystem] 2026-12-02 — the knowledge loop, with the checkpoint in it

- **One name.** At the owner's ruling of 2026-12-02: "we will use "knowledge loop"
  everywhere. There may be other names, but all should be replaced with knowledge loop". The
  Core had called it the knowledge flow, the learning loop and the knowledge-flow pipeline.
  `practice.md` (§The Knowledge Loop, formerly §The Knowledge Flow), `practice-bootstrap.md`,
  `practice-lineage.md`, `index.md`, `README.md` and 29 decision records now say "knowledge
  loop". PDR-014's title changes and its file name does not; it carries a dated amendment.
  Dated entries, quotations, `provenance.yml` and file and thread names keep their words.
- **The checkpoint has a place in the loop.** The owner, 2026-12-02: "the concept of a
  checkpoint, and its place in the wider learning loop/knowledge loop" matters, and "the
  documentation about the Practice should be updated to express that and to not contradict
  it". `practice.md` §The Knowledge Loop now states the loop's three acts: field notes as
  the continuous record, a checkpoint as the invoked capture at a session's end or a risky
  boundary, and graduation as the refinement into durable homes. The capture stage of the
  cycle diagram names both field notes and checkpoint.
- **`session-handoff` and `go` are no longer named as skills.** The owner, 2026-12-02:
  "Session-handoff doesn't matter any more" and ""Go" as a skill is just an interesting
  piece of research now ... it need not be mentioned in the Practice". The bootstrap skill
  table lists `checkpoint` where it listed `session-handoff`; the continuity contract and
  verification checks name `checkpoint` and start-right as the workflows that must point at
  the continuity host; the session-entry list drops `go`; PDR-011 no longer names a
  re-grounding workflow. Decision records that describe the handoff as the checkpoint's
  continuity component are unchanged.
- **What a receiving repository does:** the bootstrap table of skills a repository must
  provide now lists `checkpoint` and not `session-handoff`. A repository whose close skill
  is `session-handoff` provides a `checkpoint` skill that runs the whole close PDR-011's
  2026-07-28 amendment requires: work-safety verification, the continuity capture its
  `session-handoff` does, conditional consolidation, and the context-loss scan repeated to
  a fixed point. Renaming `session-handoff` alone is not enough. The `checkpoint` skill
  points at the continuity host. A link to
  `practice.md#the-knowledge-flow` must become `#the-knowledge-loop`, and a link to
  `practice-bootstrap.md#connection-to-the-learning-loop` must become
  `#connection-to-the-knowledge-loop`.

## [oak-open-curriculum-ecosystem] 2026-12-02 — skill names follow the reference instance

- At the owner's ruling of 2026-12-02 that the Core is updated as each skill rename or
  retirement lands in the reference instance ("Core change now, per rename").
- **`start-right-team` is the default session entry, solo included.** The reference instance
  retired `start-right-quick`: its body was the grounding, which is now one text that every
  entry skill reads. `practice-bootstrap.md` (the skill table and §Session-Entry Skills),
  `practice.md`, `practice-lineage.md`, `practice-verification.md` (check 7 and the
  start-flow surface) and PDR-024, PDR-026, PDR-029 and PDR-082 name `start-right-team`
  where they named `start-right-quick`. Check 7 passes when the skill, or the grounding it
  reads, references the foundation documents.
- **The deep-closeout programme is `checkpoint`.** PDR-011 gains a dated amendment; its
  2026-07-28 entry keeps the name `wrap`, and PDR-063 keeps the owner's quoted `/oak-wrap`.
- **`consolidate-until-done` is a pass of `consolidate-docs`**, no longer a skill; PDR-122
  says so.
- Not changed here: `session-handoff` stays in the bootstrap skill table as a skill a host
  may have. The reference instance now holds it as a reference of `checkpoint`; whether the
  portable skill set should say the same is not decided. `go` stays in the session-entry
  list; the reference instance has it under assessment.
- **What a receiving repository does:** its `start-right-quick` skill keeps working, but
  verification check 7 now names a skill it lacks. To pass, it makes `start-right-team` its
  entry skill and moves the grounding into a text both entry skills read.

## [oak-open-curriculum-ecosystem] 2026-12-02 — the napkin is renamed the field notes

- The capture record of the learning loop is named the **field notes**, at the owner's
  ruling of 2026-12-02 ("the napkin file ... needs to be referred to now as the field notes
  file"), and the owner's word that the rename is a Core change ("It's a Core change, and I
  approve it").
- `practice.md`, `practice-bootstrap.md`, `practice-lineage.md` and
  `practice-verification.md` use the new term, in prose, in the learning-loop diagram and
  tables, and in the templates. The bootstrap template names the skill `field-notes` and the
  record `.agent/memory/active/field-notes.md`. Verification check 8 reads "The field-notes
  rule points to a field-notes skill that exists."
- 30 decision records use the new term where they state present doctrine, including inside
  dated amendments. A quotation, and a citation of one dated entry, rotation, corpus or
  incident, keeps the word "napkin": the archive such a citation points at is named with
  that word. PDR-119's
  proposed event layout is `field-notes/<utc-timestamp>-<slug>.md`. PDR-074's pointer to
  its 2026-05-23 entries now cites the archived rotation that holds them.
- Not changed: earlier entries of this changelog, `provenance.yml`, and the file names of
  archived rotations and synthesis reports.
- **What a receiving repository renames** when it takes this Core: its capture record
  (`napkin.md` to `field-notes.md`, entries unchanged), its capture skill, its always-applied
  rule that points to that skill, and the term in its live doctrine. Its archived rotations
  keep their file names.

## [oak-open-curriculum-ecosystem] 2026-12-01 — a second way to meet the skill-listing floor

- `PDR-051`: the note on skill-listing budgets gains a dated note. Raising a platform's
  listing budget is one way to meet the floor the architecture implies; fitting the platform
  default, with fewer loaded skills and a bound on each description's length, is the other.
  The reference instance chose the second and returned its budget to the default, at its
  owner's word. The note says the floor is met only when every loaded skill's description
  is within its bound; it does not claim that it is.

## [oak-open-curriculum-ecosystem] 2026-11-29 — the first principle named in the bootstrap templates

- `practice-bootstrap.md`: the entry-point template lists **First Principle** ("strict,
  everywhere, all the time") beside **First Question**, and the principles template says the
  strict-and-complete tenet is the Practice's first principle in every repository that
  carries the Practice. At the owner's decision of 2026-11-28 that the principle applies to
  every Practice repository and always has. `practice.md` §Philosophy already states the
  principle; until now the entry-point template did not list it, so a new repository was
  told the tenet's name and not its words.

## [EngraphCode/open-curriculum-ecosystem] 2026-10-02 — six decision records and their README trued from the two-estate consolidation

- PDR-027's 2026-09-25 amendment states that a subagent's collaboration write
  is its parent's. PDR-052 says what a seat does when only held directive
  edits remain. PDR-055 names each adopting host's own build-isolation choice,
  not one repo's. PDR-064 records the five transmission failures of Director
  tenures and the cure enacted for them. PDR-081's rationale, cascade,
  consequences, forbids and falsifiability agree with its 2026-06-14
  supersession of the per-pass log. PDR-130 has a review find and answer every
  condition a record puts on its own status. The decision-record README says
  how an owner quote is carried in a PDR and that a PDR withdrawing a clause
  amends the PDR that granted it.
- PDR-057 and PDR-065 each take one line that names no host command or host
  directive.

## [EngraphCode/open-curriculum-ecosystem] 2026-10-01 — PDR-075 promoted to Proposed and PDR-130 retained at their slow-lane reviews

- PDR-075 (Director substrate-writing discipline) moves from Candidate to
  Proposed: two worked instances in sessions distinct from 2026-05-23 are
  recorded (2026-07-29, 2026-07-31), read from the events, and no successor
  bootstrap from the stream is recorded since, so Accepted waits for one or
  for the owner's ratification. One refinement is absorbed: the obligation is
  the in-window emission, and the tag marks the two classes §Tag Selection
  names. PDR-130 (two-speed learning) is retained at its first review: its
  slow-lane falsifier did not fire.

## [EngraphCode/open-curriculum-ecosystem] 2026-09-28 — the last ADR citations named by concept: the tooling and fitness family and the changelog's residue

- Seven PDRs (PDR-051, PDR-053, PDR-054, PDR-055, PDR-059, PDR-099,
  PDR-100) and five dated entries of this changelog named host ADRs by
  number: the last 21 citations, in the tooling and fitness family and the
  changelog's residue (the agent-artefact portability decision, the
  commit-skill advisory-orchestrator naming decision, the staging-boundary
  enforcement decision, the agent-tools build-isolation decision, the
  three-zone fitness model, the planning vocabulary and the inter-practice
  collaboration host phenotype). Each citation now names the concept the ADR records, per
  PDR-079 as amended; no sentence is removed, and each dated entry's claim
  stands. No ADR identifier remains in the Core.

## [EngraphCode/open-curriculum-ecosystem] 2026-09-28 — the graph, plan and continuity family's ADR citations named by concept

- Eight PDRs (PDR-011, PDR-018, PDR-038, PDR-060, PDR-081, PDR-099, PDR-119,
  PDR-134) and four dated entries of this changelog named host ADRs by
  number: 29 citations across the graph, plan and continuity family (the
  continuity-surfaces decision, the plan-node estate, the intent idea-graph,
  the self-reinforcing improvement loop, the estate knowledge graph, and the
  own-built algorithm and data-structure foundations). Each citation now names
  the concept the ADR records, per PDR-079 as amended; no sentence is removed,
  and each dated entry's claim stands.

## [EngraphCode/open-curriculum-ecosystem] 2026-09-28 — the comms-event family's ADR citations named by concept

- Six PDRs (PDR-050, PDR-074, PDR-075, PDR-077, PDR-078, PDR-119) named host
  ADRs by number: 38 citations across the comms-event family (the mid-cycle
  handoff record substrate, the tag namespace, auto-acceptance metadata, the
  heartbeat lifecycle, rotation's class-tiered archive-move, and the threading
  edge). Each citation now names the concept the ADR records, per PDR-079 as
  amended; no sentence is removed. PDR-078's related entry, which said the
  heartbeat decision was cited by identifier only, now says it is named by its
  concept.

## [EngraphCode/open-curriculum-ecosystem] 2026-09-28 — PDR-079 withdraws the ADR-identifier permission

- PDR-079 §PDR Portability Rule allowed a PDR to name an ADR by its
  identifier. That contradicted PDR-105's portability axis (a PDR must never
  cite an ADR) wherever a seat read the two together, and PDRs were written
  by it. A dated amendment-log entry withdraws the permission: a PDR names
  the concept the ADR records, and the pairing of a PDR with a host's ADR
  lives in that host's practice-index bridge. PDR-079's Status line and its
  row in the decision-record index carry the amendment. PDR-105 governs, by
  the Director's ruling of 2026-09-28.

## [EngraphCode/open-curriculum-ecosystem] 2026-09-26 — PDR-132's cost model; PDR-140's late-cure leg

- PDR-132 §Decision item 7: a pull request pays a flat cost whatever its
  size, so the optimum slice is well above one line; changes that share a
  story go as one pull request. The owner's word of 2026-09-26 and the
  Director's ruling of that hour;
  §Consequences points to `design-work-for-small-prs`, which carries the
  floor, and an amendment entry records the word. Item 1 names clause 4's
  late-cure push as the door a further push opens through.
- PDR-140 clause 4: the late-cure push requests its expected leg so the tip
  binds for the merge boundary, and that leg's findings are dispositions
  only (the Director's ruling of 2026-09-26); a new amendment entry records
  the 2026-09-25 paragraph and the ruling.

## [EngraphCode/open-curriculum-ecosystem] 2026-09-25 — PDR-142 takes the owner's words on pace and goal, and the authority class before a cure

- The owner's words on the exchange's pace ("above all, you should both go
  slow and take your time, alignment is far more important than speed
  here", 2026-09-21) and on its goal (2026-09-24 relayed; 2026-09-25 in the
  owner's own words, quoted whole) sit beside the owner's sentence.
  §Boundaries names the authority class a seat reads before curing any
  finding: a change of concept in ratified text is the owner's, and
  wording that implements the owner's concept is the seats' work under
  review. Three further sentences the consolidation of 2026-09-25 found (a
  standing move at estate scale, a relayed frame held as a relayed ruling,
  a cold reader from outside the seats' model family) add concepts to the
  record and wait for the owner's word.

## [EngraphCode/open-curriculum-ecosystem] 2026-09-25 — PDR-009's Forbidden bullet names an adapter's own content plainly

- One line: "Substantive content that is an adapter's own, in platform
  adapter directories" replaces "Substantive content of an adapter's own
  in platform adapter directories", the wording a review of PR 213 found
  incomplete.

## [EngraphCode/open-curriculum-ecosystem] 2026-09-25 — PDR-009 takes the joint cure of its substance prohibitions

- PDR-009's thin-wrapper rule and its Forbidden item now forbid substance
  that an adapter ADDS, and validator clauses (b) and (c) admit a compared
  copy only for an inline-prompt role. Before the cure the rule and the list
  forbade any substantive content in an adapter while the inline-prompt
  paragraph requires one; the cure arrived through the exchange, and this
  seat took it by receipt.

## [EngraphCode/open-curriculum-ecosystem] 2026-09-25 — context readings never stop a seat

- PDR-063 gains §Context readings never stop a seat, on the owner's word to
  every seat: no context reading stops a seat, hands its work over or starts
  a succession, and a seat keeps its records current as it goes. An
  owner-called compaction gets the compaction drill, and the same session
  resumes on the owner's word. A platform compaction gets no drill: the seat
  re-arms and carries on. After either, the seat validates against its own
  continuity record. The effectiveness calibration stays, as the reason to
  keep records current.
- PDR-063's five steps now start only on the owner's call (Step 1), and every
  succession of a live seat is deliberate; a standing owner naming counts as
  the call. §Retirement authority keeps the no-recipient broadcast and
  owner-mediated instantiation. The rationale, forbidden list, accepted cost,
  open questions and §Handover timing follow.
- Withdrawn with the context triggers: the owner-absent autonomous handoff at
  a declared deadline, the post-commit budget floor, and a coordinator's
  authority to call a succession.
- PDR-052's floor for directive-file edits stands: at or above 30% the edit
  waits for the next compaction, and the seat carries on with other work.
- PDR-078 §3 recovers a silent seat's claims without PDR-063's five steps.
  PDR-064's intersection and forced exception, PDR-077's marshal
  intersection and PDR-117's implementer handoff start on the owner's call.
  PDR-075's rationale drops the trigger.

## [EngraphCode/open-curriculum-ecosystem] 2026-09-24 — the PDR-009 inline-prompt role and its check, lint before delivery, an open PR keeps its claim

- PDR-009 gains the inline-prompt role, stated as the adapter rule's domain: a
  role that cannot
  read files, or whose bounded turns belong to its task, carries its
  template's System prompt block in its adapter, and a check compares every
  copy with its template. This estate's sub-agent validator is that check: it
  reads the scope from the templates with a `## System prompt` section and
  compares each Claude adapter's body word for word.
  `practice-bootstrap.md` (three anchors) and `practice-verification.md`
  item 11 name the inline-prompt role.
- PDR-125 clause 7 gains lint before delivery: the donor runs the
  receiver's own formatting and lint configurations over every box file, so a
  delivery never fails the receiver's formatting and lint gates. Its Status
  paragraph and index row record the amendment; the
  `inter-practice-collaboration` skill's step 7 carries the line.
- Outside the Core, in the same unit: an open pull request keeps its claim at
  closeout; a Cricket dispatch carries its stance in the prompt; and
  `record-generalisation-moves` gains two amendments.

## [EngraphCode/open-curriculum-ecosystem] 2026-09-24 — PDR-008, PDR-082, PDR-132 and PDR-027 take the exchange's amendments

- PDR-008: the body now states that the aggregate `check` applies no fixes,
  `fix` is the mutating aggregate, and CI runs every verifying leg of `check`
  under a parity check. `check:fix`, `check:ci` and the CI consolidation
  clause are retired, and the Amendment Log records the change.
  `practice-verification.md` item 9 and one-line references in PDR-022 and
  PDR-024 follow it.
- PDR-082: §What changes at n=2 gains the state line. During a long turn each
  seat sends its partner a state line at least every 120 seconds; silence past
  that is unknown state, answered by a ping, never an escalation. The
  `start-right-team` retain list names it.
- PDR-132: §Decision item 1 gains the owner's word "I don't want the number of
  rounds of PRs to go up". After round two, findings are dispositioned in the
  same turn as the last push, and a further push opens only through PDR-140's
  doors on prose-class changesets.
- PDR-027: the fork-rules lead-in counts six rules.
- The decision-record index marks the three amendments and corrects PDR-082's
  status to Adopted.
- Brought through the inter-Practice exchange (PDR-125), checked clause by
  clause here.

## [EngraphCode/open-curriculum-ecosystem] 2026-09-24 — PDR-117: the Director hears questions and requests, never state

- PDR-117, on the owner's ruling of 2026-09-23 for all agents ("do not update
  the Director unless you have a question or other request, the normal records
  keep the record"): the Implementer's compressed verdicts and deep handoff go
  to the normal records, where the Director reads them when it needs them. The
  routing contract's owner-ratified asymmetry clause keeps its words and gains
  a reading through the ruling. A dated amendment section records the change.
- The decision-record index adds PDR-125's 2026-07-08 amendment, which the
  record carries.
- The inter-Practice skill's adapter path is corrected to
  `<prefix>inter-practice-collaboration`, where the
  prefix is the estate's configured skill prefix.

## [EngraphCode/open-curriculum-ecosystem] 2026-09-24 — PDR-142, PDR-125 and the inter-Practice skill: format on receipt aligns the estates

- The follow-up wording cures the owner ratified on the Director's card of
  2026-09-23: PDR-142 gains a log entry that names no host, and the format
  tie-break grounded in the owner's word as the first ground of judging.
- PDR-125 clause 7 and the inter-Practice skill's receipt step now say
  "format on receipt": where the receiver's conventions or gates refuse the
  donor's bytes, the estates align that convention or gate so the bytes stay
  identical, and until they do the receiver changes only what its gate
  refuses, each change declared as a debt to that alignment. The skill
  carries PDR-142's ordered remedies for a donor text that is false here.
- PDR-125's phenotype note names this estate's agent-tools package, as the
  PDR gives each estate's copy its own phenotype note. The skill's adapter
  path is written host-free (`<prefix>-inter-practice-collaboration`).

## [EngraphCode/open-curriculum-ecosystem] 2026-09-23 — PDR-141: the record says when and by whose word its writes widened

- PDR-141 gains the amendment section its 2026-09-23 cure lacked: decisions
  11 and 14 push every write made on the operator's word, not only ratified
  writes; the sovereignty test says the same; decision 3's example scope key
  is the general form. The section names the owner's card. The
  decision-record index marks PDR-141's amendments.

## [EngraphCode/open-curriculum-ecosystem] 2026-09-23 — PDR-142 and PDR-125: concepts travel; bytes where they carry the concept

- PDR-142 amended on the owner's word that concept transfer is the goal and
  byte-for-byte transfer never is: identical bytes are the means wherever they
  carry the concept in the receiving estate's Practice context; where they do
  not, a missing standard is raised in the receiver, a donor's host fact is
  cured at its source, and only a context difference neither would remove lets
  the receiver write the concept in its own words, naming the difference. Its
  Amendment Log's falsifier reopens the clause with the owner. PDR-125 clause
  7's receipt sentence and its status line amended to match.
- Both owner-ratified 2026-09-23 by card, and judged here as receiver. The
  decision-record index marks both amendments, with PDR-125's two earlier ones.
- The same day, on a second owner card, PDR-142's read-through also names
  "never re-authors" and places a rendition under the third reason at
  receipt, never as an edit of a merged line (§Boundaries). Its merged-text
  bullet names a third remedy: a contradiction the donor carries too, cured
  jointly at the source in every estate that carries it. A second Amendment
  Log entry records both, with its falsifier.

## [EngraphCode/open-curriculum-ecosystem] 2026-09-23 — PDR-142: the best of each Practice

- PDR-142 (Accepted, owner-ratified 2026-09-21 by card; the owner confirmed
  the ratification on 2026-09-23) added: how the Practice's instances are
  aligned, judged and pruned. Its decision is the definition: union upward, the
  higher of two, the bad removed everywhere; the owner's scope layers; how
  each kind of surface travels; and that a ruling about the Practice given in
  one estate reaches every estate, for now. Numbered here, where PDR numbers
  are canonical.

## [EngraphCode/open-curriculum-ecosystem] 2026-09-21 — the operator-profile contract and PDR-141 say who syncs, and name no host

- `schemas/operator-profile.schema.json` `$comment_contract`: the sentence that
  said the Practice never initialises, commits or pushes the profile repository
  now states PDR-141 decisions 11 and 14 — initialising is the operator's act;
  immediately after any write made on the operator's word the Practice runs the
  check, commits and pushes under the operator's own identity, never a force, a
  rewrite or a wildcard stage. A comment-text change; no shape change, the
  version family unchanged.
- PDR-141 decision 7's emit recipe names no host tool (the host's Practice index
  names the check; the Core says `<the host's profile check>`); decision 3's
  scope-key example is the key's shape, no host's own key; the Notes'
  sovereignty test admits the sync the decisions made ("on anything but the
  operator's word").

## [EngraphCode/open-curriculum-ecosystem] 2026-09-19 — PDR-011: graduate, then archive; the four-part surface lifecycle

- PDR-011 Amendment Log, dated 2026-09-17 (the owner's decision) and landed
  2026-09-19: the finished disposition for continuity-surface content becomes
  graduate, then archive to a dated file proven byte-identical, replacing
  curate-and-delete. A memory surface is curated only when it has a role, a
  disposition, a trigger (a named workflow step) and a proof; the 2026-06-08
  disposition lacked a trigger and the surfaces grew. Archiving happens only
  after full processing, never to change a fitness category.

## [EngraphCode/open-curriculum-ecosystem] 2026-09-17 — PDR-117 and PDR-141 amendments from the dedicated consolidation

- PDR-117 §Takeover verification, with a dated amendment: neither the claims
  registry nor the heartbeat stream licenses a Director takeover. Moment 2
  rests on the outgoing Director's explicit written stand-down or the owner's
  word; a row that licenses nothing when stale licenses nothing when fresh,
  and the two reads guard only against taking the seat over a live Director.
- PDR-141 decision 7, with a dated amendment: the order at session open is
  decision 14's sync (where the profile root is a repository with a remote),
  then the profile check, then the reads, where decision 7 had said the check
  runs "FIRST"; decision 11's "before anything is synced" now reads before
  anything is read into a session, the same order, and names what the push
  leg checks (the working tree, not the pushed commits' content).

## [EngraphCode/open-curriculum-ecosystem] 2026-09-14 — PDR-141: the operator profile lives in the home directory

- New PDR-141 (Accepted: owner-ratified 2026-09-14 with the same day's
  amendment; owner-directed core): the operator profile — which
  identity acts where, how the operator wants to be written to and for,
  personal operating preferences — moves out of the checkout
  (`.agent/operator-local/profile.md`) to `~/.practice/profile/index.md`
  with repository-scoped files under `repos/<scope-key>.md`, keyed by the
  origin remote's owner and name rather than a path. Strictly optional,
  below every tracked surface, no credentials, nothing load-bearing. Names
  `~/.practice/` as the Practice's home-directory root, the first surface
  the Practice creates and consumes outside a repository; any further such
  surface needs its own decision.

## [EngraphCode/open-curriculum-ecosystem] 2026-09-14 — operator-profile schema: the Core-carried contract for the home-directory profile

- New `schemas/operator-profile.schema.json` (family 1.0.0): the frontmatter
  contract for the operator profile, the Practice's one surface outside a
  repository (`~/.practice/profile/`, per the estate's operator-profile PDR,
  numbered locally). Three document kinds — `index` (the operator
  everywhere), `scope` (one repository line, keyed by the origin remote's
  owner and name), `machine` (one machine, keyed by the short host name) —
  so the root can be an optional private git repository the operator syncs
  between machines without the estate assuming any machine. Strict shapes,
  additive-optional minors, MAJOR for a breaking change. The host binds it
  to its enforcement validator with a conformance smoke, as the wire
  contract is bound.

## [EngraphCode/open-curriculum-ecosystem] 2026-09-09 — PDR-027 open question: which model name wins when four disagree

- PDR-027 §Notes gains a dated open question, re-homed from the host's
  open-questions register at the 2026-09-09 dedicated consolidation: the
  identity tuple's `model` field can be declared, reported, observed and
  configured to four different values (a July 2026 Codex config named a
  model the CLI silently overrode), and no clause names which wins. The
  question carries its resolution path (the field's consumers — the naming
  registry, the Cricket tally, the identity preflight — are read first) and
  a candidate precedence for that lane to test, not a decision.

## [EngraphCode/open-curriculum-ecosystem] 2026-09-09 — PDR-131 amendment: the landing slot under a strict-currency ruleset

- PDR-131 gains an Amendment Log entry: where the owner keeps the
  strict-currency ruleset policy (decision 5), the `pr-lifecycle` skill's
  Phase 7 landing slot — one PR syncs at the slot word, the rest gather
  reviews and wait — is that policy's cost made orderly, not a return of
  the one-at-a-time grants decision 3 retired; the Director still grants
  eligibility, never position, and the slot lapses the day the policy is
  dropped. Measured 2026-09-08/09 on the fork's default branch (eleven,
  then seven serial landings under `strict_required_status_checks_policy`).
  Written when a reviewer read the skill's slot clause and decision 3 as a
  contradiction.

## [EngraphCode/open-curriculum-ecosystem] 2026-09-07 — PDR-140 records-class reading; one rebudget per PR; residue homes

- PDR-140 amended — new Decision clause 9, with the Amendment Log entry
  of 2026-09-07 as the revision record: on a records-class
  artefact whose verification point is merge, clause 2's
  merge-verification sentence reads through prong one as written — a
  falsehood clears the bar when a reader acting on the artefact would be
  misled by it; a statement wrong under a rule today is not over-bar per
  se. Clause 4's rebudget is granted once per PR and its push carries
  over-bar cures and queued ledger writes only; a later over-bar finding
  still cures, in a push carrying nothing beyond that cure and any queued
  ledger writes; a routed finding's durable write rides the next push that
  lands or lands alone as the final settlement push; post-final-head
  route writes land together in at most one ledger push, a later route's
  write on the seat's napkin or a records PR already open, never by
  reopening the reviewed PR; each control carries its own falsifier. A
  routed residue's
  named home is an existing
  register row or a PR already open for its own story, never a PR opened
  to carry residue; a residue PR that exists anyway has a settlement
  budget of one push. Measured on five records-class PRs (seventeen
  rounds, fifty-three cures) ended by the owner's wordless out-of-band
  skill invocation — clause 8's anti-pattern recurring. Falsifier: one
  below-bar disposition that misleads a reader before the next records
  pass reverts the reading by dated amendment.

## [oak-open-curriculum-ecosystem] 2026-08-13 — provider-independent capability composition

- New PDR-139, status Proposed: separates provider-independent semantic
  capability contracts from explicit host composition; makes omission
  capability-specific; separates provider extensions; and requires behaviour
  portability wherever another binding serves a capability — with state
  portability for authoritative state and an exercised rebuild from
  authority for derived state — plus, for each named external provider, a
  documented and exercised
  independent composition: another conforming binding, a local or
  self-hosted binding, or omission of a non-constitutive capability. The
  pattern is tested across storage, telemetry, and agent tooling.

## [oak-open-curriculum-ecosystem] 2026-08-02 — cost-of-change gradient (Lichen guards Phloem)

- New PDR-135, status Proposed: gives the cost-of-change gradient a portable
  identity outside the software-architecture, inquiry, and Practice contexts
  that revealed it. The pattern places recurring responsibilities and shared
  assurance at the most general coherent owner, adds context through thinner
  specific compositions, preserves orthogonal dimensions and recursive scales,
  and requires world-return before claiming human value. It explicitly limits
  “near-zero” to the marginal reuse cost of already-understood mechanics and
  carries admission tests and losing conditions.

## [oak-open-curriculum-ecosystem] 2026-08-01 — derivation-source provenance clause (Moss calls Loam)

- PDR-027 amended: a new derivation-source provenance clause — where a tool
  DERIVES an identity value from the collaboration registry on an
  operator's behalf, the source is FRESH CLAIM rows only (seed-derived at
  claim open); commit-queue identity fields are operator-typed relays and
  are never a derivation source; the claim∪queue union remains legitimate
  as evidence (disagreement tests, plausibility nets, liveness and
  collision checks), never as a source. The tool-side complement of the
  same-day authored-surface obligation: that clause governs what a hand
  writes, this one what a tool reads in order to write. Ruled in-session
  2026-08-01 (Director lens-resolution); the PDR is the field-role home.

## [oak-open-curriculum-ecosystem] 2026-08-01 — identity visual-disambiguator doctrine (Moss calls Loam)

- PDR-027 amended: the render-time visual-disambiguator display token (the
  join key, a hyphen, and the last three characters of the canonical `id`;
  bare join key when a block carries no `id`) with its field-role doctrine —
  display-only, never persisted, never a join/lookup/parse key — and the
  GENERAL authored-surface obligation: any hand-authored cell, field, or
  flag value whose value is the join key carries the bare wire prefix (the
  failure prevented is a silent parser mis-bind, not a loud error).
  §Identity schema restates the obligation at the point of use.
- PDR-125 clause 5 amended (display true-up): the authored-surface
  bare-join-key rule made primary; the renderer shape rule stated — the
  token where identities can be confused (two or more blocks in one
  rendered view, or a diagnostic naming one identity in contrast to
  another), the sanctioned join-key copy-source view bare independently
  of both, keying sites never adopting,
  the statusline the worked hold-out, heartbeat subject lines disposed
  under both rules with PDR-078's "chat-readable short form" glossed to
  the bare prefix; the Tier-1 conformance floor line re-worded to match
  without raising the floor; the field's wire meaning, derivation,
  join-key role, schema, and version family explicitly unchanged.
- PDR-029 amended: Layer-3 identity-audit source vocabulary trued to the
  shipped instrument — the comms EVENT stream, never a rendered shared log
  (a generated read model has no historical snapshot). The historical v4
  entry stays byte-frozen; the new entry is the correction, per the
  append-honest correction shape.

## [oak-open-curriculum-ecosystem] 2026-07-31 — knowledge-estate RATIFIED (Falcon hunts Flight)

- PDR-134 ratified Proposed → Accepted at the in-session sitting (owner card
  answers, 2026-07-31), together with its host phenotype (the estate knowledge graph decision) and the
  `planning-and-intent-estate` strategic node. Obligation-5 cascade executed:
  dated cross-references added to PDR-014 and PDR-130; PDR-081 gains the
  curator concept-scheme stewardship note (owner-ratified same sitting);
  consolidation skills gain concept nodes as a graduation target class.

## [oak-open-curriculum-ecosystem] 2026-07-31 — knowledge strata and the concept layer (Falcon hunts Flight)

- New PDR-134 (knowledge strata, carriers, and the concept layer), status
  Proposed pending owner ratification. Names four generality strata with
  homing questions, extends PDR-105's direction law to graph edges and
  concept relations, fixes the three knowledge carriers (prose claims,
  front-matter assertions, concept-scheme referents), and binds the concept
  lifecycle (candidate → working → ratified; computed confidence vs
  authored status, never conflated). Host phenotype: the estate
  knowledge graph decision plus the `planning-and-intent-estate` strategic node,
  presented for ratification together.

## [oak-open-curriculum-ecosystem] 2026-07-25 — liveness taxonomy (Torch mends Residue)

- New PDR-133 (liveness classes and the Platform Liveness Declaration), status
  Proposed pending owner ratification. Names fourteen liveness classes with
  mnemonic (never ordinal) identifiers and explicit per-class dependencies —
  eleven incoming (`DISPATCH`, `SUBSTRATE`, `PROCESS`, `BINDING`, `CURSOR`,
  `INTEGRITY`, `DELIVERY`, `NOTIFY`, `LOOP`, `ABSORB`, `CAPABILITY`) and three
  outgoing (`EMIT`, `REGISTRY`, `PROGRESS`) — each with a characteristic failure
  attested by a worked instance. The classes form a PARTIAL order: `LOOP` is
  incomparable to the delivery path (the founding instance is a live reasoning
  loop behind a dead notification path), and the three outgoing classes are
  mutually independent. States the reading rule (an observation is
  evidence only about the classes on the path it traversed, and about nothing
  else), the self-observation corollary with its never-self-certifiable set
  (`NOTIFY`, `LOOP`, `ABSORB`, `CAPABILITY`, `PROGRESS` require an external
  observer, owner as fallback), the two external instruments (observed
  deliverable movement; a content-bearing challenge reply), the
  class-to-decision matching rule, the absence conjunction (retirement requires
  BOTH instruments negative, which preserves the remote work-evidence
  cross-check), and the per-platform declaration obligation with three answer
  states (certified, cannot-certify, and certified-but-contract-suspended for a
  class a portable contract suspends) plus a named transition landing for
  platforms already in operation. Authored on owner instruction as
  agent-platform variety grows; PDR-078 reads as the `EMIT` specialisation on
  ratification. The incoming-watcher, outgoing-heartbeat, and
  event-driven-wake rules each gain a thin class pointer and keep their
  operational detail.

## [oak-open-curriculum-ecosystem] 2026-07-23 — fork-identity amendment (Magma mends Sulphur, dedicated consolidation)

- PDR-027 amendment + new §Decision subsection "Forks, duplicates, and
  inherited context": a fork or restart-duplicate derives identity from
  its OWN session id as its first act; memory of a seat is not tenure of
  a seat (tenure = registry row + continuity + owner witness; registry
  `agent_id` rows are ground truth for singleton-seat occupancy); fork
  from certified fixed points only (compact → reground → fork, the
  baseline carrying the fork rules inside itself); rename before move.
  Three worked instances 2026-07-23 (seat-collision, restart-duplicate
  solipsism, the first fork fleet's owner-observed zero-prep siblings).

## [oak-open-curriculum-ecosystem] 2026-07-23 — PDR-018 host-realisation amendment (Heron lifts Summit)

- PDR-018 amendment: the source host's lifecycle-lane realisation
  (`future/`/`current/`/`active/` directories, promotion workflow) is
  superseded by the plan-node estate (the host's plan-node estate decision; owner-ratified
  decisions register D23, 2026-07-22). The portable planning discipline —
  end goals, workflow contracts, readiness gates — is unchanged; the
  lane-placement sections remain the pattern for lane-shaped hosts.
  PDR-121's portable glossary needed no change (its host mirror, the
  planning-vocabulary decision, carries the dated realisation amendment per
  the PDR-079 pairing).

## [oak-open-curriculum-ecosystem] 2026-07-20 — dedicated consolidation graduations (Siren lifts Trench)

- New PDR-129 (diagnosis reads whole surfaces first; failure catalogues are
  open sets) — the reasoning-time face of the closure-over-open-sets
  generator named by the 2026-07-20 merge-drive retrospective.
- PDR-117 amendment: "nothing is 'mine'" owner ruling (blockers are
  constraints with unblocking options, never possession or owner-queues).
- New PDR-130 (two-speed learning), with the AIP-142 wrap-family skills (wrap, retrospective,
  knowledge-safety-sweep, free-play) and the skill-composition reference;
  the slow-lane register section seeded in pending-graduations.
- New PDR-131 (merge concurrency is free; quality binds at settled-READY) —
  the 2026-07-20 net-to-zero merge drive's owner-ratified doctrine: merge
  eligibility binds at settled review round + green checks, concurrency
  between eligible PRs is free, auto-merge arms only at settled-READY under
  a Director grant.

## [oak-open-curriculum-ecosystem] 2026-07-13 — post-review truings to PDR-125, PDR-063, PDR-064 and the ceremony surfaces (Monsoon herds Airstream, PR review rounds)

- Review-round truings amending clauses of the 2026-07-08 window: PDR-125
  clauses 3 and 5 (quiet-write scoping; clause 3's
  registration list extended to the full identity block, building on
  clause 5's platform/model fields; override precedence
  with the derived-only anomaly qualification and `(agent_name, id)`
  collision disambiguation; the
  successor-details-are-hypotheses rule mirrored into the runnable
  ceremony); PDR-063 (two-axis + post-commit signal
  model with the observable next-cycle floor; §Retirement authority with the
  executable wait bound and the no-recipient Step 4 transport exception;
  §Deliberate succession initiator discriminator); PDR-064 (transport-
  exception mirror in the coordinator-retirement intersection); the
  join-ceremony skill, cross-repo rule, and start-right-team mirrors; the
  inter-practice collaboration host-phenotype amendment.
- Successor-wave truings (Aspen stirs Blossom, same review arc): PDR-064
  intersection step 1 gains the coordinator-seat deadline-default
  reconciliation (the owner-absent default action is this sequence's
  steps 2–6 — the part the retiring seat itself can execute, realising
  PDR-063's "remaining Steps 2–5" with Moment 1 interleaved; step 7 is
  the receiver's Moment 2); the join-ceremony skill's QUIET comms-tail read gains
  heartbeat-tagged events (a comms heartbeat counts exactly like a
  watcher-file heartbeat), the retirement-window time bound applied to
  all three comms-tail categories, and the exemption-window veto
  bounded per PDR-078's own shapes (a named-closing-boundary window
  runs from its opening event to its boundary regardless of age —
  including PDR-064's forced-retirement Step 5 broadcast as a grace
  window's closing boundary; exemption openings are resolved as
  opening/closing pairs from canonical event history, never a bounded
  tail; PDR-078's consumer-absent exemption is NOT a scannable window
  — it is derived from the home's current registry/conductor state
  with self-healing exits, and because its seats can be unclaimed and
  heartbeat-silent the QUIET read also consults ground-truth work
  surfaces — in-window git activity vetoes QUIET; a truly empty
  estate reads QUIET); the cross-repo rule's QUIET
  description now mirrors the skill's four-part liveness check (the
  three coordination surfaces plus the ground-truth git-activity
  veto) instead of an informal gloss; the start-right-team retirement mirror
  restores PDR-063's authority qualifier (owner or coordinator word
  redirects the seat — not any word) and states the role-determined
  default action (a coordinator seat declares the PDR-064
  intersection's steps 2–6, never the bare Steps 2–5 block); PDR-064's
  Date header carries the 2026-07-13 amendment; PDR-125 clause 6's
  schema enumeration trued to the landed v1 scope and aligned to the
  five landed wire shapes — identity tuple, exchange delivery comms
  event, claim repo_ref, watcher heartbeat file, watcher seen file
  (the schema covers the delivery comms event, never box-file
  frontmatter — box files stay pin-free prose per clause 7), with the
  clause-6 amendment recorded in PDR-125's own Status header; the
  wire schema's title and scope annotations de-pinned to estate-local
  numbering (annotation-only, no wire change, same version); PDR-064's
  §Forbidden and §Accepted Cost absolutes qualified with the PDR's own
  authorised-forced-retirement exception; the QUIET liveness read
  stated as time-windowed (every event newer than the retirement
  threshold), never a fixed newest-N tail.

## [oak-open-curriculum-ecosystem] 2026-07-08 — PDR-125 + PDR-063 amended in the cross-estate window

- PDR-125 carries the v1 clause-conservation amendment batch: clause 3 gains the
  asymmetric-naming and cwd-is-a-coordinate sentences; clause 5 gains
  seed-only name derivation, all-successor-details-are-hypotheses, and
  platform+model as explicit never-inferred registration fields; clause 6
  gains the exchange innovation posture (per-item twin dispositions);
  clause 7 gains format-normalise-on-receipt and corrections-are-new-events.
  The join-ceremony skill and the cross-repo rule carry the matching step
  amendments plus the owner's read-scoping ruling (read-only estate looks
  are unceremonied; the ceremony binds collaboration boundaries).
- PDR-063 gains §Retirement authority (owner rulings 2026-07-08: no
  self-declared exhaustion ever — measured metrics only; owner-present the
  owner calls handoffs; owner-absent surface-then-autonomous at a measured
  signal — the ~50 % effectiveness-window start primary under rotating cast,
  the ≥ 80 % ceiling, or a measured post-commit shortfall, whichever fires
  first) and
  §Deliberate succession (the in-flight discriminator), composing with this
  estate's effectiveness-window refinement.

## [oak-open-curriculum-ecosystem] 2026-07-08 — PDR-126: gates land strict in one landing (Corsair guards Channel, dedicated consolidation)

- PDR-126 authored (`pdr_kind: governance`): a gate lands at ERROR with full
  estate conformance in one landing — existing violations are fixed or
  category-moved as part of the landing; a violation-allowlist is an escape
  hatch with paperwork; category-relocation, never exemption; existing
  warn-tier surfaces are transition debt, never precedent. Graduates the
  2026-07-07 owner correction chain (the zero-IO ruling and its deepening).
- Decision-records README index: PDR-125 row restored (index drift — the
  record existed on disk but was absent from the index) and PDR-126 added.
- PDR-027 amendment: a mid-session model switch is a continuous seat (the
  session-seed-derived identity is stable; the switch updates the existing
  row's `model`, never adds a row).
- Incoming box cleared (owner-approved, integration verified in landed
  artefacts): the plan-estate refounding synthesis (2026-07-06 —
  absorbed by the plan-corpus refounding protocol plan and executed through
  R0) and a teaching bundle (2026-07-05 — teachings 1/4/5 live
  here as the R0b plan-state engine, the Box flow, and PDR-125 +
  protocol.json + the wire schema; teaching 3's challenge-clean-bills clause
  absorbed into the reviewer-adjudication surface). Residuals routed with
  destinations to the `agentic-engineering-enhancements` thread record:
  recomputable team state (teaching 2) → the WS0 protocol-authoring agenda;
  the worker agent-class generator (teaching 3) → the agent-tooling lane.

## [oak-open-curriculum-ecosystem] 2026-07-07 — WS0c + WS0e: conformance recomputed, the wire contract lands core-carried

- NEW core-carried declaration artefact `.agent/practice-core/protocol.json`
  (`{ schema_version, protocol_version, tier_floor, extensions }`): this
  estate declares protocol 1.0.0 at a tier-1 floor advertising the
  `comms-threading` extension. `pnpm protocol:conformance`
  (`agent-tools/src/protocol-conformance/`) RECOMPUTES the tier from
  artefacts per PDR-125 §Conformance — live self-run reports tier-1; every
  detector carries a break fixture. Phenotype note: the usage-spec anchor is
  quote-agnostic.
- NEW core-carried artefact
  `.agent/practice-core/schemas/inter-practice-wire.schema.json` (contract
  1.0.0): the machine-readable contract for the cross-estate wire shapes
  (PDR-125 clause 6). `agent-tools/src/protocol-wire/` carries the
  version-family validators (cross-family contact is a typed refusal) and
  the reconciliation binding test tying this estate's strict comms-event
  schema to the contract in both directions.

## [oak-open-curriculum-ecosystem] 2026-07-06 — Inter-Practice collaboration protocol: PDR-125 + join-ceremony skill; exchange model gains its second mode (Lapwing herds Eyrie, cross-estate session)

- PDR-125 authored (`pdr_kind: governance`): the inter-Practice
  collaboration protocol — the verification-scarce-testimony-economy
  preamble (recombination as the anti-ratchet), the seven clauses
  (repo-reference vocabulary; coordination-home declaration; join
  ceremony; foreign-substrate discipline incl. a-watcher-is-a-writer;
  join-key identity display; shared-spec + shared-schema versioning
  with the version-family compat contract; concepts-vs-pointers
  exchange layering), the owner-ratified v1 conformance floor
  (Tier-0 box / Tier-1 hosting, proof-typed), the third-estate
  falsifier, and the second-consumer non-goal boundary.
- New portable skill `inter-practice-collaboration` — the runnable
  join ceremony (the PDR's enactment); new portable rule
  `cross-repo-sessions-run-the-join-ceremony` — its discoverability
  trigger. The inter-practice collaboration host phenotype records the WHAT
  of the local mechanics (declared-home override, statusline join key).
- `practice.md` and `practice-lineage.md` §Plasmid Exchange amended:
  exchange named as two modes of one class on shared substrate —
  transformation (dead material at a pin) and conjugation (live,
  negotiated, bidirectional) — completing the Core exchange model.

## [oak-open-curriculum-ecosystem] 2026-07-06 — PDR-117 Director-craft amendment (Nettle tracks Acorn)

Best-effort authored (PDR-104) at the dedicated consolidation, graduating the
pending-graduations register's Director-operating-model item (owner-corrected three times,
validated across the ten-Director curriculum-hub rotation). Six clauses appended to PDR-117:
owner-launched peers implement / Director dispatches read-only reviewers only (with the
narrowed degenerate-team exception); don't park lanes mid-session; decide-and-drive; the
Director proposes landing points; rulings-as-artefacts as a first-class dispatch output; and
minimum-action's inward face (anchor in the impact).

## [oak-open-curriculum-ecosystem] 2026-07-06 — PDR-049 gains the sequential-identifier collision clause (PR #295 merge run-in, Hyena spins Lamplight)

Amended PDR-049 (Memory and State File Merge Semantics) with §Sequential-identifier
collisions: when two branches independently mint the same next number for different
artefacts (frictions, ADRs, PDRs, numbered patterns), the trunk-landed copy keeps the
number, the other side renumbers to the next free number re-derived at merge-execution
time, every index and in-content reference updates in the same change, and both sides'
substance survives in full. Owner-ratified Practice-wide standard; founding instance the
PR #295 F-111 collision (main's sandbox/zsh friction vs the branch's comms
threading-edge friction).

## [oak-open-curriculum-ecosystem] 2026-07-03 — PDR-060 gains corollary 4: independent convergence is the strongest signal (ws1b rescue disposition, Vega mends Oblivion)

Amended PDR-060 (Tooling Friction Is First-Class User Feedback) with a fourth operational
corollary, graduated from a proven-real rescued discovery candidate: when multiple agents
independently converge on the same emergent workaround for a tooling gap, the convergence
itself is evidence the capability belongs natively in the tool — route it as a
native-support candidate on the owning tooling backlog, not as another friction anecdote.

## [oak-open-curriculum-ecosystem] 2026-07-03 — PDR-122 invariant 5 gains the measurement-corpus clause (ws1b rescue disposition, Vega mends Oblivion)

Committed checkpoints are also a measurement corpus: before scoping new instrumentation for
an "unmeasured" quantity, check whether deterministic code over the already-banked judgments
yields it — "unmeasured" often means "unanalysed" (worked instance: inter-lens vote
correlation measured in minutes from committed checkpoints, 2026-07-03).

## [oak-open-curriculum-ecosystem] 2026-07-02 — PDR-118 gains open question 6: the external staleness-reaper (dedicated consolidation, Rosemary stirs Bracken)

The ungraceful-death liveness question (self-emitted signals cannot be stopped by a dead
session; a dead-man's-switch primitive that reaps from outside is likely needed; owner
architectural decision) re-homed from the host open-questions register into PDR-118's
model-level open questions, beside the composed-liveness question it extends.

## [oak-open-curriculum-ecosystem] 2026-07-02 — PDR-123 authored: agentic design panels (dedicated consolidation, Rosemary stirs Bracken)

New `pdr_kind: pattern` PDR graduating the design-panel protocol from its founding worked
instance (the corpus-analysis v2 design panel, report 2026-06-29): independent
restraint-by-default generators, a MECE facet cut, a diverse-lens critic **ensemble** (the
marginal critic beats the marginal designer), orchestrator-held synthesis, proportionality,
and the self-improvement loop (each application refines the PDR). Promoted on first instance
per owner direction; PDR-122 cross-referenced as the adjudicative sibling. The
decision-records index also gained the missing PDR-122 row.

## [oak-open-curriculum-ecosystem] 2026-07-02 — PDR-122 extended with checkpointing, calibration-first, and fleet economics (dedicated consolidation, Rosemary stirs Bracken)

Amended PDR-122 (Agentic Judgment Pipelines) from the 2026-07-01/02 discovery-run worked
instances, authored best-effort per PDR-104:

- **Invariant 5 (new)**: independently-failing stages are split and checkpointed; recovery is
  seeded continuation from committed checkpoints with a stage discriminant, never blind resume.
- **Invariant 6 (new)**: calibrate judgment before scaling spend — known-answer canaries first
  behind a deterministic abort breaker, ~1/10th pilot before a full run; a judgment-regime change
  is a design change requiring recalibration (measured 47% vs 10.6% keep across regimes).
- **Invariant 4 (extended)**: turns × context dominates fleet cost (least-privilege single-turn
  voters are 7–17× cheaper); budgets declared pre-run in every billing denomination; a cost
  backstop firing is a fork, not a failure; ceiling re-authorisation is owner-scope.

The companion always-on firing rule `agentic-judgment-conserve-by-default` (named by PDR-122
§Consequences) was authored in the host rule tier in the same pass.

## [oak-open-curriculum-ecosystem] 2026-06-21 — practice-lineage restored to the evolution record; principles evacuated by intent (owner-directed, Ferret seeks Tunnel)

Owner-directed clarity-of-purpose restoration: "the Practice lineage is supposed to be a
git-like record of the branching and merging and transplanting and evolution of the Practice
in different contexts … it is not supposed to encode principles." Authored best-effort
(PDR-104); docs-adr-expert assessed.

- **Restructured**: `practice-lineage.md` restored to a single purpose — the evolution record,
  the narrative companion to `provenance.yml`: provenance mechanism, plasmid exchange & merge,
  genesis/branching scenarios, two-way merge, maturity & adaptation. Removed from it: §Learned
  Principles (evacuated, below) and the what-it-is / how-to-apply sections (§Principles,
  §Metacognition, §Testing Philosophy, §Agent Pattern, §Workflow Commands, §Always-Applied Rules,
  §Knowledge Flow, §Session-Entry Skills, §Validation) — verbatim duplicates of
  `practice.md` / `practice-bootstrap.md` / `practice-verification.md`, conserved there.
  855 → 288 lines.
- **Evacuated by intent** (no tombstones; home-before-remove): the 19 axioms + 28 active
  principles routed to their homes — ~37 already duplicated in `practice.md`, `principles.md`,
  bootstrap, or PDR-004/005/015/018/024 (deleted, conservation verified first-hand); the
  genuinely unhomed authored fresh.
- **Added**: PDR-108 (generalise where generalisation does not cost utility), PDR-109 (culture is
  what propagates across instances — the transmission of disposition), PDR-110 (repo-state
  enforcement is its own proof layer + RED-first). All portable.
- **Amended**: PDR-002 (the reinforcement-vs-multi-framing boundary); `practice.md` §Structure
  (agent files are first-class infrastructure) and §Meta-Principles (homes-by-intent; rule-vs-skill;
  intent-over-mechanics); `practice-bootstrap.md` (engineering-imperative enumeration as the
  repo-case template; source-pointers repointed off the retired lineage sections). Per the tier
  model — PDRs are portable, `principles.md` holds repo-specific cases that may be based on PDRs.
- **Repointed**: trinity + PDR-005 + Core `index.md` role descriptions to the evolution-record
  framing; 0 broken references.

## [oak-open-curriculum-ecosystem] 2026-06-18 — best-effort doctrine authoring + recurrence-capture at the drain (dedicated consolidation, Wisteria spins Bark)

Authored under the best-effort policy this entry records (no owner pre-ratification;
reviewers run: assumptions-expert SOUND-WITH-FIXES, docs-adr-expert FIX-NEEDED — both
absorbed before commit).

- **Added**: PDR-104 (best-effort Practice-doctrine authoring in dedicated
  consolidation sessions) — the primary agent authors/amends doctrine on best effort
  without owner pre-ratification of each change; mistakes accepted, the knowledge flow
  corrects them. Preserves PDR-003 sub-agent protection, the kept action-authority /
  safety gates, and the PDR-101 quorum (as review, not pre-ratification). Disambiguates
  the 2026-06-16 "Core-edit" gate (sub-agent-protection sense kept; per-amendment
  owner-approval sense relaxed). Graduates the `PG-best-effort-consolidation-policy`
  register item (register drained to decision-debt 0).
- **Amended**: PDR-003 §Decision — reconciled the stale "with the human's consent in the
  loop for changes of substance" wording to best-effort-no-pre-ratification (cites
  PDR-104); sub-agent prohibition unchanged.
- **Amended**: `consolidate-docs` skill — step 7 `duplicate` disposition gains a
  recurrence check (a recurring-despite-home concept routes to the doctrine-traction
  mechanism lane per PDR-098, not silent deletion); step 8 §3-§4 reconciled to
  best-effort authoring (cites PDR-104).

## [oak-open-curriculum-ecosystem] 2026-06-16 — universal CLI API-surface-design consistency (owner-directed)

- **Amended**: PDR-055 — generalised from the coordination-CLI affordance set to
  universal CLI API-surface-design consistency. Added clauses 7–10
  (ask-only-caller-knowledge and default/derive tool-knowable values; teaching-help
  content; actionable boundary errors; universal consistency with a conformance
  guard); broadened the Scope split (clauses 1–6 coordination CLIs; 7–10 every CLI in
  every Practice repo); retitled; Falsifiability axis added. Owner direction:
  API-surface-design consistency is a universal requirement for all CLIs in all
  Practice repos.

## [oak-open-curriculum-ecosystem] 2026-06-14 — comms-research closeout consolidation (Marlin weaves Marsh)

The dedicated consolidation closing the comms-corpus research thread graduated its flagship
findings into Core doctrine (owner-approved at the closeout walk; the measure of impact is
use and observation triggering refinement through the knowledge flow, not pre-review):

- **Amended**: PDR-089 — the two-reader mutual-first-hand loop named as the external-check
  *phenotype* for sustained research/verification work (a standing reciprocal reader, not an
  ad-hoc pass; corpus-scale evidence from the thread). Sharpens Decision 3.
- **Amended**: PDR-011 — Amendment Log: a thread is a multi-lane container (concurrent,
  independently-pickup-able lanes, each its own state/branch/trigger; no single "Next safe
  step"). Operative format-definer: `threads/README.md` §"Concurrent lanes"; the
  `session-handoff` step-3 field and `continuity-practice.md` align on next touch.
- **Amended**: PDR-081 (Proposed) — the per-pass log's disposition-pointer surface superseded
  by `permanent-doc-is-the-consolidation-record` (the commit plus homed substance are the
  curator's record); the `curator-pass` SKILL §Per-Pass Log aligned.
- **Related host directive**: `directives/metacognition.md` gained §"Fluency Is a Warning,
  Not a Confirmation" (dual of the friction section — smoothness is the trigger to ground the
  situational fact first; passive lessons need a firing gate).

## [oak-open-curriculum-ecosystem] 2026-06-12 — owner-approved amendment queue authored (Thyme wakes Canopy dedicated consolidation)

The amendment queue the owner approved at the 2026-06-11 register walk
("next dedicated session authors without re-asking") landed in one pass:

- **Authored**: `PDR-092-mechanical-firing-moments-over-vigilance-clauses.md`
  (knowledge-flow discipline: mechanical firing moments as the durable
  graduation default, vigilance clauses as interim capture; corollary —
  an untested mechanism is prose in costume).
- **Authored**: `PDR-093-self-correcting-measurable-deliverables.md`
  (`pdr_kind: pattern`; deliverables sequenced by consumption so a
  successor's gate breaks on predecessor drift; host plan skill amended
  to carry the drafting discipline).
- **Amended**: PDR-064 — pre-positioning matured into a shadow-period
  process; standing-successor authorisation + the citable-gate test
  (resolves deferred open question 4); Director-session closeout
  obligations; Status Proposed → Accepted per its own fired trigger.
- **Amended**: PDR-011 — two clauses: subjective register reconciled to
  "valued when genuine; voluntary always" (no volume/thinning monitor),
  and the completeness backstop split into externalisable claim
  verification vs holder-exclusive context-loss detection. The mirror in the
  host's continuity-surfaces decision updated.
- **Amended**: PDR-078 — new §7 emit-side loop hygiene (posture derived
  at emit time, one timestamp per tick, stop-loop-then-emit-end,
  stderr-captured failures).
- **Amended**: PDR-085 — instrument/discovery deliverables (beneficiary
  = the team enabled to explore; receipt = first real reading produced
  and consumed; PDR-093 as the honesty mechanism).
- **Verified already-homed**: the continuity-surface disposition PDR
  candidate — its full substance landed as PDR-011's 2026-06-08
  amendment; no duplicate PDR authored.
- **Three approved folds landed**: PDR-051 gains the
  skill-listing-budgets-rise-with-adoption note (F1); the commit skill's
  bounded lock-wait section replaced with the stricter
  no-autonomous-lock-contact direction (F2); the host continuity
  directive's §Continuation Records gains the
  supersession-refreshes-the-auto-surfaced-chain clause (F5).

## [oak-open-curriculum-ecosystem] 2026-05-11 — PDR-059 regenerator-output-classification graduated (Fronded Flowering Seed session)

Graduated the 2026-05-10 Quiet Lurking Mask pending-graduations entry
"Hook-chain re-staging absorbs files post-verify-staged" to a new PDR
on owner-direction trigger. Cure-shape selected by owner at session
open: option iii (classification by intent), authored as a
structurally distinct PDR rather than an amendment to PDR-054 because
the taxonomy over hook-staged files is a new concept not present in
the PDR-054 asymmetric-cure framing.

Practice Core changes:

- **Authored**: `PDR-059-regenerator-output-classification.md`. Three-
  class taxonomy (Class A intentional regenerator output; Class B
  intentional auto-fix of already-queued files; Class C arbitrary
  peer-work absorption — forbidden). Enumeratively-bounded Class A
  producer manifest as the structural gate. Post-hook-pre-commit
  classification gate as the trailing complement to PDR-054's
  pre-hook `verify-staged` fingerprint check.
- **Amended**: `decision-records/README.md` index — PDR-059 row added.
- **Cross-reference**: PDR-054 §Related extended with PDR-059
  pointer (the post-hook absorption case is governed by PDR-059's
  classification doctrine).
- **Host-repo operational application**: amendment to the host's
  staging-boundary enforcement decision authored separately (host
  phenotype; PDR substance is portable).

## [oak-open-curriculum-ecosystem] 2026-05-10 — `.agent/commands/` retirement (Tempestuous Darting Zephyr session)

Closed the commands-retirement loop of PDR-051 and the host's agent-artefact
portability decision (its §2026-05-09) on
`feat/mcp-graph-support-foundation`. Five commits landed; five
reviewers dispatched in parallel; all actionable findings applied.

Practice Core changes:

- **Amended**: `practice.md` Three-Layers Mermaid diagram — `CANON`
  node label drops `.agent/commands` (was wrongly teaching the retired
  surface to hydrating repos).
- **Amended**: `practice-bootstrap.md` §Skills section retitled to
  describe the two-surface adapter contract
  (`.agents/skills/jc-<name>/SKILL.md` + `.claude/skills/jc-<name>/SKILL.md`)
  with manual-edit prohibition surfaced explicitly. Removed §Required
  Commands subsection and replaced with §Required Skills using
  canonical `SKILL-CANONICAL.md` paths. Renamed §SKILL.md Format to
  §SKILL-CANONICAL.md Format and removed the retired multi-surface
  model reference (`.cursor/skills/`, `.gemini/skills/`,
  `.github/skills/`).
- **Confirmed portable**: practice-core-portability rule fired
  in-session and caught an attempted repo-specific ADR reference
  during authoring; reworded before commit. Worked instance of the
  rule operating during authoring, not just at review.

## [oak-open-curriculum-ecosystem] 2026-05-10 — QUAR-1 reformulation (Quiet Lurking Mask session)

Owner-directed graduation of the quarantined `apply-don't-ask` /
`stop-inventing-optionality` doctrine candidates per the 2026-05-01
reframings. The carry-over briefing surfaced the owner-decision; the
owner chose (a) reformulate-and-land. Pair-reviewed by docs-adr-expert,
onboarding-expert, and assumptions-expert before staging. Practice
Core changes:

- **Added**: `PDR-057 empirical-answerability`. Pre-question gate:
  before posing a fork to the owner, the agent first determines
  whether the question is empirically answerable from code, data,
  vendor docs, generator output, schema, or log files; if so, the
  agent reads those surfaces. The discharge action is reading, not
  acting — the destructive-operation guard problem that quarantined
  the predecessor doctrine is structurally absent. Supersedes the
  quarantined `apply-don't-ask` candidate.
- **Added**: `PDR-058 three-tier-optionality-decomposition`.
  Decomposes `stop-inventing-optionality` into three impact-named
  surfaces — decision optionality (subsumed by PDR-057), design
  optionality (closed-shape cure), outcome optionality
  (falsifiability cure) — each with its own diagnostic and home in
  the Practice graph. The single-rule shape is rejected as
  wrong-layer. Decomposition is open to further surfaces as evidence
  emerges (interface, sequencing, scope optionality). Supersedes the
  quarantined `stop-inventing-optionality` candidate.
- **Updated**: `quarantine/apply-dont-ask-doctrine.md` frontmatter
  flipped to `status: quarantine-cleared` with PDR-057/058 cleared-by
  reference; original substance preserved as historical evidence of
  the 2026-05-01 destructive incident.
- **Updated**: `pending-graduations.md` quarantined-status section
  drained to empty; QUAR-1 entry body updated to graduated; new
  routing-label entries opened for design-optionality and
  outcome-optionality per PDR-058 §Surfaces 2 and 3.
- **Updated**: PDR README index now lists PDR-057 and PDR-058.

## [oak-open-curriculum-ecosystem] 2026-05-10 — pending-graduations full drain (knowledge graduation session)

Owner-invoked deep consolidation pass (Sylvan Fruiting Glade / claude-code /
claude-opus-4-7-1m). Owner reframed the pending-graduations register's
self-deferral vocabulary as fabricated avoidance and directed full drain in
session. Practice Core changes:

- **Added**: `PDR-052 directive-file-context-budget`. Standing rule:
  directive-file work (editing `.agent/directives/*` and host equivalents)
  runs only when context usage is below 30% of the active session's budget.
  Sequencing corollary fixes directive-file work as the FINAL step of any
  consolidation pass. Self-applying clause: this PDR is itself directive-
  shape doctrine and the rule applies to its own edits.
- **Added**: `PDR-053 orchestrator-vs-gate-structural-cure (advisory
  polarity)`. Polarity-at-three-surfaces structural cure for the recurring
  conflation of advisory enforcement orchestrators with blocking hook
  chains: filename + banner + skill-doctrine. Five evidence instances
  across four agents in 24 hours; reading-only cures lose to artefact
  gravity.
- **Added**: `PDR-054 asymmetric-cure-discipline`. A behavioural cure for
  a shared-state failure mode that fires only when *every* operator
  follows it is asymmetric: it protects the applier but not peer-
  triggered manifestations. Third-instance trigger graduates the cure to
  symmetric structural enforcement; cure documentation must record its
  symmetry classification.
- **Amended PDR-014** (Consolidation and Knowledge-Flow Discipline) —
  polarity required at pattern graduation. Every pattern instance MUST
  declare polarity (`pattern` | `anti-pattern`) in frontmatter and as a
  blockquote header. Categories remain orthogonal to polarity.
- **Added**: `PDR-055 cli-affordance-set-discipline-for-coordination-tooling`. Coordination CLIs on a Practice-bearing repo's collaboration
  surfaces (`claims`, `commit-queue`, `comms`, identity) implement the
  affordance triple (`list`, `show`, `watch`) with consistent filter
  flags. Full help on every flag-validation failure. Robust render
  boundaries (one bad entry does not block the surface). CLIs invoked
  via built dist, not source-on-each-invocation. Owner-stated cures
  graduated.
- **Added**: `PDR-056 inter-agent-collaboration-protocol`. Ten named
  cures for multi-agent coordination on shared state: out-of-band
  brief acknowledgement; read/write claim mode; heartbeat-or-die;
  overflow protocol; comms CLI ergonomics; wall-clock authority;
  threaded render; worker initiates on empirical surface; deferred
  commit until task-close + ack; wait-for-ack on deadlined defaults.
  Each cure carries inline validation status (Hypothesis →
  Validated as N≥3 evidence accumulates).

## [oak-open-curriculum-ecosystem] 2026-05-09 — focused distilled.md graduation pass

Owner-directed focused consolidation pass on `distilled.md` (Woodland
Sheltering Glade / claude-code / claude-opus-4-7-1m). Three PDR amendments
land Practice-governance substance previously held in distilled:

- **PDR-018 (AMENDED)** — five planning-discipline rules graduated:
  lead-with-narrative, CLI-first enumeration before owner questions,
  locally-producible-evidence-first for validation closures, split
  client-compatibility from deployment-validation lanes, dry-run
  multi-step workflows against accumulated state. Held-on-future-plan
  unblocked per the Sequenced-Deferral graduation in the same pass.
- **PDR-026 (AMENDED, two amendments)** —
  *Sequenced-Deferral Discipline (three modes)* graduated: sequenced
  deferral (preferred), sequencing-sequenced deferral (rare), hidden
  declaration of non-action (forbidden). Three corpus-window instances
  confirmed in `historical-napkin-synthesis-2026-05-09.md` §F4 + §F11.
  *Per-Session Closure Owns the Loop* graduated: loop-cost reframed
  from inherent to artefactual; closure discipline is the steady-state,
  reactive graduation passes are recovery work.

## [oak-open-curriculum-ecosystem] 2026-05-07 — state/memory substrate contract split clarified

Owner-directed consolidation after the first host-local substrate inventory
seed. Practice Core changes:

- **Practice framing clarified** — the Practice is recorded as a philosophy
  and commitment, not merely a specification repository. Specification is named
  as a powerful portability tool for implementation-agnostic processes,
  contracts, approaches, and support systems.
- **Fitness interaction clarified** — non-healthy fitness output must remind
  agents to preserve substance first and route pressure structurally, not
  reactively trim memory or Practice Core content.
- **PDR-050 (AMENDED)** — State and Memory Substrate Contracts now separates
  the transferable substrate contract specification from each host's filled
  substrate instance. Portable vocabulary and templates travel with Practice
  Core; concrete roots, commands, schemas, exclusions, current gaps, and
  migration ledgers stay in the host bridge or host memory surfaces.
- **Clarified**: `merge_class` carries exact PDR-049 vocabulary only; missing
  or partial declaration status belongs in adjacent metadata.
- **Added**: portable severity and repair vocabulary plus transition-surface
  guidance for retired or legacy state homes.

## [oak-open-curriculum-ecosystem] 2026-05-04 — insight-capture-at-moment-of-occurrence graduated to PDR-048

Layer-2 second pass continuation. The active-memory discipline
that governs *when* an insight is written down is now codified as
its own Practice-governance decision record. Practice Core
changes:

- **Added**: `PDR-048 insight-capture-at-moment-of-occurrence`.
  Three moves applied at the moment an insight surfaces:
  capture before closure (resist closure-pressure deferral);
  capture between primary actions, not after them (resist
  flow-state deferral); capture the partial form and let the
  whole emerge through writing (resist substance-not-yet-fully-
  formed deferral). Adopter scope: every Practice-bearing repo
  where insights surface in conversation. Composes with
  PDR-011 (continuity surfaces — this PDR governs the entry
  point), PDR-014 (consolidation — captures here are the
  substrate the flow operates on), PDR-046 (layered-processing —
  captures preserved here are what graduates upward layer-by-
  layer), and PDR-047 (rule-applies-always — companion
  deliverable: this PDR governs *when* a rule is written;
  PDR-047 governs *how* it is written).
- **Index updated**: `decision-records/README.md` index gains
  PDR-048 row.

## [oak-open-curriculum-ecosystem] 2026-05-04 — rule-applies-always doctrine-authoring discipline graduated to PDR-047

Layer-2 second pass continuation. The doctrine-authoring half of
the rule-applies-always pair (the structural-enforcement half
lives at PDR-038) is now codified as its own Practice-governance
decision record. Practice Core changes:

- **Added**: `PDR-047 rule-applies-always-doctrine-authoring`.
  Three tests applied at the moment a rule is authored or
  amended: substance test (read clause-by-clause for "the rule
  does not apply here" intent); vocabulary test (cross-check
  against the host's hedging trip-list as cheap detection); and
  re-frame test (when either fires, re-frame the rule to ban the
  bad shape rather than grant exceptions; if a re-frame is
  impossible, split the rule). Adopter scope: every
  Practice-bearing repo where rules, principles, ADRs, PDRs, or
  governance documents are authored or amended. Composes with
  PDR-038 (structural-enforcement scanner downstream of authoring),
  PDR-043 (rush-impulse cue 1 vocabulary trip-list at general
  output time), and PDR-044 (innate-immunity layer at write-time
  is the runtime form of Test 1's substance check).
- **Index updated**: `decision-records/README.md` index gains
  PDR-047 row.

## [oak-open-curriculum-ecosystem] 2026-05-04 — layered knowledge processing graduated to PDR-046

Layer-2 second pass under the owner-stated layered-processing
methodology (preserve first, restructure second). The methodology
itself is now codified as a Practice-governance decision record.
Practice Core changes:

- **Added**: `PDR-046 layered-knowledge-processing`. Generalises
  the per-write learning-preservation rule into a layer-orchestration
  discipline. Three moves: process layers bottom-up without
  interrupting a lower layer to remediate an upper layer; suspend
  in-process form-keeping on any layer currently being processed;
  address a layer's residual fitness pressure by graduating
  substance upward, not by compression. Adopter scope: every
  Practice-bearing repo with multi-layer knowledge surfaces and a
  fitness-style diagnostic. The PDR self-applies — the methodology
  is what produced it; PDR-045 was the first deliverable of the
  pass that surfaced the rule, this PDR-046 is the second.
- **Index updated**: `decision-records/README.md` index gains
  PDR-046 row.

## [oak-open-curriculum-ecosystem] 2026-05-04 — workspace-first investigation discipline graduated to PDR-045

Layer-2 graduation pass under the owner-stated layered-processing
methodology (preserve first, restructure second). Practice Core
changes:

- **Added**: `PDR-045 workspace-first-investigation-discipline`.
  Three structurally similar failure modes (diagnostic retry of
  remote tooling when local artefacts exist; parallel infrastructure
  proposals when shared packages already cover the contract;
  acting on stale brief enumerations instead of querying live state)
  share one shape and one fix: exhaust the workspace's existing
  inventory before reaching for external tooling, before authoring
  new shared infrastructure, and before treating any brief's
  enumeration as authoritative. The discipline composes with
  PDR-033 (vendor-doc review is the vendor-platform-specific case
  of the same shape).
- **Index drift fix**: `decision-records/README.md` index updated
  to include PDR-043, PDR-044, and PDR-045 (PDR-043 and PDR-044
  were authored but not indexed; this entry catches up the index).

## [oak-open-curriculum-ecosystem] 2026-05-03 — rush-impulse three structural cues graduated to PDR-043

Owner-directed corrective consolidation. Practice Core changes:

- **Added**: `PDR-043 rush-impulse-three-structural-cues`. Three
  output-time cues (vocabulary trip-list; conditional-discipline
  check before proposing structure; first-principles framing
  question) that compose into a cohesive defence against the
  rush impulse. The cues operate upstream of fences: at output
  drafting, before substance is committed.
- **Removed**: an earlier draft pair on producer-output structure
  that prescribed "carve out the operation; record the carve-out
  as a domain constraint" with "honest framing for external
  producers" hedging. Same shape as a withdrawn skip-register
  pattern, different vocabulary. Deleted outright; no audit
  trail of incorrect concepts.

## [oak-open-curriculum-ecosystem] 2026-04-28 — disposition drift graduated into PDR-018

Owner-directed deep consolidation after repeated PR-87 planning drift. Practice
Core changes:

- **PDR-018 (AMENDED)** — Planning Discipline now forbids presenting check-side
  disposition as a fallback when the governing principle says the finding is an
  architectural signal. Phase-boundary principle re-reads must leave an
  artefact, with PDR-029 as the tripwire authority.

## [oak-open-curriculum-ecosystem] 2026-04-28 — agent-work capabilities assigned to the Practice

Owner-directed consolidation after the repo/tooling/Practice boundary was
clarified. Practice-Core changes:

- **PDR-035 (NEW)** — Agent Work Capabilities Belong to the Practice. Agent
  collaboration, coordination, work management, direction, lifecycle, identity,
  claims, handoff, review routing, learning flow, command/rule activation, and
  adjacent agent-operational mechanisms are Practice substance by default.
- **Phenotype boundary named locally** — host repos own only local files, state
  instances, tools, hooks, platform wrappers, schemas, scripts, and execution
  plans. This repo's implementation boundary is recorded in the host-side
  agent-work-Practice phenotype-boundary ADR (see practice-index Concept ↔ ADR map).

## [oak-open-curriculum-ecosystem] 2026-04-28 — Practice/tool feedback and live collaboration surfaces refreshed

Owner-directed documentation pass after active multi-agent friction around
shared communication writes, platform-specific `agent-tools`, and
collaboration-channel discoverability. Practice-Core changes:

- **Practice/tool feedback capture** — the napkin and bootstrap guidance now
  require agents to capture frustrations, friction, insights, ideas, wishlist
  items, and general impressions from the Practice and host-local tools that
  implement Practice capabilities. The originating host repo named its own
  TypeScript-specific implementation surface in its bridge index; the portable
  behaviour remains Practice-level.
- **Collaboration state refresh** — `practice.md`, `practice-verification.md`,
  PDR-011, and PDR-024 now reflect the current live state: shared communication
  log, active claims, advisory commit queue, closed claim history, decision
  threads, sidebars, joint decisions, and escalations. UTC ISO 8601 timestamps
  with trailing `Z` are named as the collaboration-state convention.

## [oak-open-curriculum-ecosystem] 2026-04-27 — queue governance graduated into PDR-029

Owner-directed queue graduation pass after a session-close commit
successfully self-applied the advisory commit queue and exact
staged-bundle verification.
Practice-Core changes:

- **PDR-029 (AMENDED)** — Perturbation-Mechanism Bundle gains Family A Class
  A.3: shared git transaction / authorial-bundle discipline. The class
  requires commit-window discovery, an observable advisory FIFO queue artefact,
  and exact staged-bundle verification before durable history is written.
- **No session-counter primitive** — the amendment explicitly keeps
  session-count TTL out of the queue doctrine unless a real session-counter
  primitive lands in the same pass. Wall-clock expiry remains a stale-reporting
  signal only.

Adjacent host-repo work archives the completed execution plan and leaves
operational command details in the collaboration-state lifecycle docs.

## [oak-open-curriculum-ecosystem] 2026-04-26 — graduation pass landing four PDR additions plus two amendments

Owner-directed `/jc-consolidate-docs` graduation pass routed seven
distilled-md doctrine entries to permanent homes per the genotype/
phenotype routing rule (PDRs and patterns are genotypes broadly
applicable across repos; ADRs are phenotypes specific to this
repo). Practice-Core changes:

- **PDR-033 (NEW)** — Vendor-Doc Review for Unknown Unknowns in
  Third-Party Platform Plans. Plans targeting third-party platforms
  must schedule a vendor-doc review pass at plan time AND dispatch
  the matching vendor-specialist reviewer at substantive
  implementation time. Two empirical instances on Sentry on
  2026-04-26 (capability gap + contract violation), both invisible
  to in-house reviewers.
- **PDR-034 (NEW)** — Test Fixtures Encode Production Shape, Not
  the Code's Expectation. Fixtures crossing trust boundaries must
  anchor to documented or captured production reality with a
  date-stamped citation. Operationalises principles.md
  §Test Data Anchoring at the fixture-authorship level.
- **PDR-015 (AMENDED)** — Reviewer Authority and Dispatch
  Discipline gains a 2026-04-26 amendment for parallel reviewer
  dispatch and structural-then-pre-landing review phasing.
  Different reviewer roles see different things; sentry-reviewer
  catching the fingerprint MAJOR while code+test-reviewer passed
  with NIT/MINOR is the canonical instance.
- **PDR-026 (AMENDED)** — Per-Session Landing Commitment gains a
  2026-04-26 amendment establishing owner-directed pause as a
  load-bearing planning move. The pause IS the session's landing
  target, not a deferral. Touches five-to-six surfaces; ritual
  extraction queued if the pattern fires three times.

Practice-instance pattern (memory/active/patterns/) added:
`vendor-doc-review-for-unknown-unknowns.md` carrying the in-repo
proof and operational mechanics, citing PDR-033 as the cross-repo
doctrine.

Adjacent host-repo work (recorded for cross-reference, not
travelling with Core): two host-side ADRs landed on the originating
host's ADR surface alongside the Core graduation pass — a new
config-load-side-effects ADR plus a call-site-uptake amendment to
the existing host-side observability decision. Identifiers tracked
in the host repo's ADR index.

## [oak-open-curriculum-ecosystem] 2026-04-26 — learning before fitness correction

Owner corrected a consolidation inversion: fitness limits, including hard and
critical thresholds, are health signals and must never outrank preserving
understanding. `consolidate-docs`, `practice.md`, `practice-lineage.md`,
`practice-bootstrap.md`, PDR-014, and the host's three-zone-fitness-model
ADR (see practice-index Concept ↔ ADR map) now say capture,
distillation, graduation, and useful writing happen first; fitness pressure
created by preserving knowledge is routed to later structural response
(refine, split, graduate, or owner-approved limit change), not used to
suppress learning.

## [oak-open-curriculum-ecosystem] 2026-04-26 — collaboration lifecycle made portable Practice

WS4-style lifecycle integration promoted WS0-WS3A collaboration state from
local operational docs into the Practice-facing surfaces. `practice.md`
now names `.agent/state/` collaboration state as a structural and workflow
surface; `practice-lineage.md` teaches start-right / session-handoff
coordination responsibilities; PDR-024 names collaboration-state
consultation as a vital integration surface. The host-side
agentic-engineering-practice ADR and practice-propagation ADR (see
practice-index Concept ↔ ADR map) were refreshed so the ADR narrative
matches the live Practice Core package and
host-local coordination state instance. Closeout review also clarified the Practice
Core quality taxonomy: hard gates are always blocking, while specialist
review is preferred evidence whose findings require disposition and block
only when classified as blocking or when they surface hard gate / rule
failures.

## [oak-open-curriculum-ecosystem] 2026-04-25 — PDR-011 amendment: live coordination state recognised as a sibling artefact class to memory

Owner-approved amendment surfaced from the consolidate-docs run after
WS0 of the multi-agent collaboration protocol landed. PDR-011's
continuity-surface map now acknowledges `.agent/state/` as a live,
ephemeral, signal-like surface class distinct from `.agent/memory/`'s
durable, lessons-learned character. New §"Live coordination state
(2026-04-25 amendment)" added with the state-vs-memory comparison table;
Amendment Log updated; Host-local context extended to name the state
surface. Substance: state surfaces feed memory via the existing
capture → distil → graduate → enforce pipeline. State is not a fourth
continuity type — operational / epistemic / institutional remain the
three types — it is a sibling artefact class contributing signal to
capture. Boundary cited to the host's `agent-collaboration` directive
and the host's `.agent/state/README.md` (host-local files; bridged
from the practice-index).

## [oak-open-curriculum-ecosystem] 2026-04-22 — Session 8 (ARC CLOSE): doctrine-consolidation arc closed across eight sessions

Owner instruction at session close: *"there is no next session,
this simple expansion of the memory system has been going on for
two days, there cannot be endless 'nexts'. How do we close this
out right now?"* — the eight-session staged doctrine-consolidation
arc on the `memory-feedback` thread closes here. Originally six
sessions; reshaped 6→7 at Session 6 close per
[PDR-026 §Deferral-honesty discipline](decision-records/PDR-026-per-session-landing-commitment.md)
when reference-tier reformation became load-bearing; reshaped 7→8
at Session 7 close to separate the rehoming first-drain pass from
arc-close mechanics. The plan archives at this entry.

### Session 8 landings

- **Pattern graduation**: `feel-state-of-completion-preceding-evidence-of-completion`
  promoted to `.agent/memory/active/patterns/` at owner-confirmed
  3/3 (cross-session independent instances Sessions 4 + 5 + 7;
  Session 7 instance was the unilateral `principles.md` 24000→27000
  char-limit raise, owner intervention, file resets). Pattern
  recognition: agent feels the *state* of completion (todos
  checkmarked, plan structurally walked) and acts on that feeling
  before producing the *evidence* of completion (per-file owner
  conversation actually held, owner explicitly approves each
  disposition). Removed from pending-graduations register.
- **Reference-tier rehoming first-drain pass executed**: full
  sweep (NOT brief — owner expanded scope at session open,
  delegating decision authority and inviting reviewer second
  opinions). 22 MOVED + 4 DELETED + 1 KEPT in
  `.agent/research/notes/`; lane README absorbed the agentic-
  engineering hub README; 13 active surfaces relink-updated; bay
  reduced to single residual (`personal-item/`). Reviewer second-
  opinion gate fired pre-execution (`assumptions-reviewer` +
  `architecture-reviewer-barney`); both produced BLOCKING findings
  (live-reference list incomplete; `practice-core/` accretion
  would violate PDR-007; one-file `reference/` subdirectories
  would violate PDR-032 clustering discipline); all blockers
  accepted; v2 dispositions table re-routed accordingly.
- **Plan archives**: this arc plan
  (`staged-doctrine-consolidation-and-graduation.plan.md`) and
  the rehoming plan
  (`reference-research-notes-rehoming.plan.md`) both moved to
  `agentic-engineering-enhancements/archive/completed/`.
- **`memory-feedback` thread archived**: `next-session.md` record
  deleted per PDR-026 §Lifecycle; row removed from
  `repo-continuity.md` §Active threads;
  `observability-sentry-otel` resumes as next-active thread.
- **Pending-graduations register sweep**: arc-resolved entries
  removed (pattern graduation entry; rehoming-execution entry;
  observability-substance-restate entry; CHANGELOG-drift entry;
  practice-bootstrap.md drift entry; pattern-promotion-bar entry).
  Four directive files (`principles.md`, `AGENT.md`,
  `testing-strategy.md`, `continuity-practice.md`) carry forward
  as the existing Due-but-not-blocking entry per Session 7 owner
  amendment (current excesses owner-accepted; owner-appetite-
  triggered, no SLA).
- **Three rehoming open items** recorded as honest PDR-026
  deferrals on durable surfaces (NOT carried as new pending-
  graduations register entries that would block arc-close): (a)
  `personal-item/agentic-engineering-practice.md` disposition
  decision — owner conversation required; recorded in
  `.agent/research/notes/README.md`; (b) `platform-adapter-formats.md`
  PROMOTE-TO-REFERENCE proposal — owner-vet required per PDR-032;
  recorded in archived rehoming plan + `.agent/reference/README.md`;
  (c) `boundary-enforcement-with-eslint.md` PROMOTE-TO-REFERENCE
  proposal — same.

### Eight-session arc summary (Sessions 1-8)

The arc graduated overdue Practice doctrine surfaced by the
2026-04-21 consolidation dry-run, installed Family-A and Family-B
perturbation tripwires per PDR-029, and reformed the `reference/`
artefact tier under PDR-032. Major landings across the arc:

- **6 new portable PDRs**: PDR-027 (Threads / Sessions / Identity);
  PDR-028 (Executive-Memory Feedback Loop); PDR-029 (Perturbation-
  Mechanism Bundle with Family A Classes A.1 + A.2 + Family B);
  PDR-030 (Plane-Tag Vocabulary); PDR-031 (Build-vs-Buy Attestation
  Pre-ExitPlanMode); PDR-032 (Reference Tier as Curated Library)
- **PDR amendments**: PDR-005 (source-side preservation and
  seeding); PDR-011 ×2 (continuity surfaces); PDR-012 (reviewer-
  findings disposition discipline — closed Session 7's most-
  overdue Due item carried 5 sessions); PDR-014 (graduation-target
  routing); PDR-015 ×2 (friction-ratchet trigger + reviewer phases
  aligned to lifecycle); PDR-019 (ADRs state WHAT, not HOW);
  PDR-026 ×2 (per-session-per-thread landing commitment +
  Notes/Graduation-intent structural refactor + landing-target
  definition + deferral-honesty discipline); PDR-027 (workstream-
  collapse / Active threads as the identity register); PDR-029
  Amendment Log ×2 (active-tripwire markdown definition; Class-A.1
  Layer 2 retraction)
- **ADR amendments** (host-side, identifiers tracked in the host repo's
  ADR index): the Clerk public-alpha-temporal-scope ADR; the
  continuity-surfaces ADR (host-side companion to PDR-011)
- **Rules**: `no-verify-requires-fresh-authorisation` (Session 5);
  `register-identity-on-thread-join` + Cursor adapter (Session 4);
  `executive-memory-drift-capture` (Session 4);
  `plan-body-first-principles-check` (Session 1, front-loaded for
  Sessions 2-3 coverage); `documentation-hygiene`
  (enforces "Misleading docs are blocking")
- **Principles**: "Owner Direction Beats Plan"; "Misleading docs
  are blocking"; "Cardinal rule"
- **Pattern graduations**: `inherited-framing-bias`;
  `passive-guidance`; `feel-state-of-completion-preceding-
  evidence-of-completion`
- **Reference tier reformation (PDR-032)**: 35 files relocated en
  bloc to `research/notes/` Session 6; rehoming first-drain pass
  executed Session 8 (22 MOVED + 4 DELETED + 1 KEPT)
- **Outgoing triage closed**: `practice-context/outgoing/` reduced
  to `README.md` only; substance absorbed into PDR-005, PDR-009,
  PDR-010, PDR-012, `practice-lineage.md`
- **Continuity surfaces formalised**: `repo-continuity.md` §Active
  threads as the identity register; per-thread next-session
  records under `threads/`; workstream layer retired (collapsed
  into thread next-session records); track filename convention
  updated; lane state substructure named
- **Tripwire installations**: Class A.1 (plan-body first-principles
  check); Class A.2 (session-open identity registration; session-
  close identity audit at `/jc-session-handoff` step 7c; stale-
  identity audit at `/jc-consolidate-docs` step 7c); Family B
  (taxonomy-seam meta-check; cross-plane path scan; orphan-item
  signal); cross-plane path rules + workstream tags + Source plane
  napkin tag
- **Platform-agnostic commit skill** at canonical
  `.agent/commands/commit.md` with Claude + Cursor + Codex
  adapters and AGENT.md citation; platform parity load-bearing
  for every Family A rule

### Owner amendments at Session 7 close (load-bearing)

- Fitness function limit excesses declared **acceptable for now**;
  current state per `pnpm practice:fitness`: HARD result, 4 hard
  violations, 10 soft. None of these are blocking arc-close.
- The `pnpm practice:fitness --strict-hard` exits-0 DoD requirement
  was **DROPPED** for both Session 7 close and Session 8 arc-close.
- `consolidate-docs` step 9 (fitness) runs **informationally only**
  going forward in this arc.

### Surface relink updates

13 active surfaces (PDRs, READMEs, plan bodies, skills,
practice-index) relink-updated for the rehoming pass. PDR-027 +
PDR-032 + practice-index + roadmap + multiple READMEs updated to
point at the archived plan locations.

### Falsifiability

- `.agent/plans/agentic-engineering-enhancements/current/staged-doctrine-consolidation-and-graduation.plan.md` does NOT exist
- `.agent/plans/agentic-engineering-enhancements/future/reference-research-notes-rehoming.plan.md` does NOT exist
- `.agent/memory/operational/threads/memory-feedback.next-session.md` does NOT exist
- `.agent/memory/operational/repo-continuity.md` §Active threads does NOT contain a `memory-feedback` row
- `.agent/memory/active/patterns/feel-state-of-completion-preceding-evidence-of-completion.md` exists
- This CHANGELOG entry exists at the top of the file

## [oak-open-curriculum-ecosystem] 2026-04-22 — Session 6 (reshaped close): PDR-005 source-side amendment + PDR-032 reference tier as curated library

The Session 6 closing arc absorbed an owner-stipulated scope
expansion mid-execution that reshaped the session's terminal target
from "close the doctrine-consolidation arc" to "land the
reference-tier reformation honestly". The doctrine-consolidation
arc itself does NOT close at Session 6 — Phases D (holistic
fitness exploration), E (PDR-012 most-overdue Due item), and F
(arc close + thread archive + observability-sentry-otel
re-activation) defer to Session 7 with named triggers. The
deferral was applied per the
[PDR-026 §Deferral-honesty discipline](decision-records/PDR-026-per-session-landing-commitment.md)
landed earlier in the same session: the load-bearing target of
Session 6 became the reformation; remaining doctrine-consolidation
work that does not fit honestly within the budget is named-trigger
deferred, not partially completed.

- **PDR-032 (Reference Tier as Curated Library)** — new PDR
  defining `.agent/reference/` as a curated library tier with
  three criteria (deliberately promoted, evergreen, owner-vetted)
  and a three-step lightweight process (substantiate / justify /
  owner-vet). Adds subdirectory discipline (3+ documents per
  thematic subdirectory), an aging gate at each holistic-fitness
  pass, and a holding-bay model (`.agent/research/notes/`)
  for material in transit between tiers. Routing per PDR-014
  §Graduation-target routing: governance decision (defines an
  artefact tier and its gate); load-bearing across multiple
  surfaces; portable across the Practice network. Composes with
  PDR-007 (outgoing material may graduate into reference under
  PDR-032's gate) and PDR-014 (the routing pattern produces
  reference-promotion candidates; the routing decision is not
  itself the promotion event).
- **PDR-005 amendment (source-side preservation and seeding)** —
  new §Source-side preservation and seeding subsection in PDR-005
  §Decision absorbing source-side discipline that was previously
  carried in two outgoing-context files
  (`cross-repo-transfer-operations.md` and
  `seeding-protocol-guidance.md`). Substance covers material-value
  calibration, seeding bundle priority order, bundle hygiene at
  source, activation parity at source-expectation level,
  three-state promotion at receiver, and the bidirectional source
  model. The two outgoing files were defects under PDR-007 (no
  durable home for their substance); the proper home is PDR-005
  since source-side preservation is the counterpart of
  destination-side transplantation already named by the PDR.
  Source files deleted post-amendment. Class A.1 verdict: the
  amendment body is positive-form, names genuine doctrine, and
  composes with PDR-007 / PDR-006 / PDR-009 without restatement.
- **Reference-tier reformation executed** — all 35 files across
  13 subdirectories under `.agent/reference/` were relocated en
  bloc to `.agent/research/notes/` (preserving subdirectory
  structure) using `git mv` to preserve history. The relocation
  was structural, not editorial — no per-file judgement was made
  about whether each item belonged in research/ long-term. Per-file
  disposition is tracked by the new
  `agentic-engineering-enhancements/future/reference-research-notes-rehoming.plan.md`
  (in `future/`, not `current/`, because no SLA is imposed on the
  holding bay). The new `.agent/reference/README.md` explains the
  tier's three criteria, the lightweight process, the subdirectory
  discipline, and the aging gate; the new
  `.agent/research/notes/README.md` explains the holding-bay
  status, the disposition-pass options, and the bay-retirement
  condition.
- **First three promotions under PDR-032** — three previously-outgoing
  files passed the substantiate / justify / owner-vet gate in
  Session 6 Phase-C Batch 2 disposition and were promoted into
  `.agent/reference/`:
  `design-token-governance-for-self-contained-ui.md`,
  `starter-templates.md`, `health-probe-and-policy-spine.md`.
  Promotion justifications are recorded in the new reference
  README's §Current contents table. These are the inaugural
  applications of PDR-032's gate; their next aging review is at
  the next holistic-fitness exploration pass (Session 7).
- **Integration into other surfaces** — the new tier definition
  was integrated into:
  - `practice.md` Artefact Map row for `.agent/reference/`
    (refined from "Supporting reference material" to "Curated
    library tier — owner-vetted, evergreen, deliberately-promoted
    read-to-learn material; promotion-gated per PDR-032")
  - `practice-bootstrap.md` Reference / Research definitions
    (reference is now curated, default landing is research; the
    holding bay is named explicitly)
  - `directives/orientation.md` Layers table + Routing Rule
    (Reference now distinguishes curated-library from default
    exploratory; the routing rule names the gate)
  - `research/README.md` (Reference row updated; Holding Bay
    section added)
- **Active references updated** — host-local surfaces with broken
  links to the relocated material were updated to point to the new
  research-notes paths with transitional status notes (rerouting
  applied across the host repo's foundation README, practice-index,
  expert skills, operational repo-continuity entries, several plan
  files, the host-side biological-architecture ADR, and the docs
  README; full per-surface list captured in the host repo's commit
  history for this session).
- **Outgoing triage closed honestly** — Phase C completed all
  immediately-actionable batches (Batch 1 deletes; Batch 2
  reformation + promotion; Batch 4 PDR-005 amendment + delete);
  Batch 3 (5 pattern-promotion candidates) deferred to Session 7
  dedicated pattern-graduation pass per the explicit owner
  decision. The `outgoing/README.md` was refreshed to reflect the
  current state, the new five-substantive-homes contract (PDR-007
  + PDR-032 composition), and the routing rule via PDR-014.
- **Deferred to Session 7 with named triggers**:
  - Phase D: Holistic fitness exploration (5 hard-zone items
    per-file disposition; 9 soft-zone reviewed; coupling with
    napkin rotation + distilled compression)
  - Phase E: `reviewer-findings-applied-in-close-not-deferred`
    PDR-012 amendment
  - Phase F: doctrine-consolidation arc close, thread archive,
    `observability-sentry-otel` re-activation, plan archival
  - Outgoing Batch 3: 5 pattern-promotion candidates
- **Honest deferral evidence** (per PDR-026 §Deferral-honesty
  discipline): named priority trade-off was the reference-tier
  reformation's load-bearing-ness given owner stipulation;
  evidence was the scope (35 files relocated, new PDR drafted,
  3 promotions executed, 14+ active surfaces updated);
  falsifiability is testable — the doctrine-consolidation arc
  did not close in Session 6, but the reformation did.

## [oak-open-curriculum-ecosystem] 2026-04-22 — Session 6 (closing the doctrine-consolidation arc): PDR-014 graduation-target routing + PDR-026 deferral-honesty discipline

Session 6 of the staged doctrine-consolidation arc opened with a
meta-routing problem the prior sessions did not solve: pending
candidates were being routed ad-hoc into rules / PDRs / commands /
patterns by case-by-case judgement rather than by a principled
home-selection pattern. Owner explicitly named the gap: *"we
shouldn't be making ad-hoc decisions about rules, pdrs, commands
etc... there should be a right place for this, and there can be
more than one place if appropriate, but we need to establish a
pattern for how we handle this sort of thing"*. This session
landed the missing routing pattern, applied it to the open
candidates, and then closed the arc.

- **PDR-014 amendment (graduation-target routing pattern)** —
  authored a new top-level §Graduation-target routing section
  defining the surface taxonomy (pattern, PDR, rule, principle
  line, ADR amendment, command rubric, plan-body meta-decision)
  with what each holds and how each fires; a routing-decision tree
  (failure-mode → pattern; novel governance → PDR; cross-cutting
  always-on enforcement → rule; one-line invariant → principle;
  workflow-step enforcement → command rubric; plan-local meta →
  plan body); composition discipline for cases where a candidate
  legitimately lands in multiple homes (pattern + PDR; PDR +
  rule; PDR + command rubric); anti-patterns (convenience
  routing, double-booking governance, naming a register surface
  as a category). Class A.1 first-principles check fired on the
  body before owner ratification; owner approved as drafted +
  selected new-top-level placement. Composes with the
  workstream→thread terminology refresh in this PDR (5
  references at lines 63/71/73/76/157) — single Amendment Log
  entry covers both.
- **PDR-026 amendment (deferral-honesty discipline)** — first
  application of the new routing pattern: the
  `deferral-honesty-rule` (3/3 cross-session independent
  instances) routed to "PDR + command rubric" composition. New
  §Deferral-honesty discipline subsection in PDR-026 §Decision
  defines positive requirements for an honest deferral (named
  constraint or trade-off + evidence + falsifiability), with
  common convenience phrases as diagnostic examples not
  forbidden-words list. Operationalised through `/session-handoff`
  step rubric ("Record the landed outcome" deferral justification
  field) and `/consolidate-docs` ("Deferral-honesty discipline
  applies throughout" prefix to all deferrals surfaced by the
  workflow). Symmetric with PDR-026's existing docs-as-DoD
  discipline.
- **`/session-handoff` rubric extended** — Step 1 ("Record the
  landed outcome") now requires `<what prevented>` for unlanded
  cases to satisfy PDR-026's deferral-honesty discipline: name a
  concrete blocker, named priority trade-off (with explicit
  evidence), or external dependency. Convenience phrases ("budget
  consumed", "out of scope", "next session") are not acceptable
  unless tied to a named external constraint with evidence.
- **`/consolidate-docs` rubric extended** — new top-level
  "Deferral-honesty discipline applies throughout" section
  before §Steps establishing that all deferrals surfaced or
  recorded by consolidation must satisfy PDR-026's discipline
  (with concrete examples of where this applies in steps 5, 7a,
  7b, 9d, 9e).
- **Lost substance re-homed** — `observability-sentry-otel`
  thread next-session record's broken citation to `repo-continuity
  § Standing decisions` (substance lost when the standing-decisions
  surface was retracted Session 4) re-homed by inline restate per
  the routing pattern's plan-local-meta-decision branch:
  attribution-gap-acceptance is thread-local (specific to a
  retroactive observability-thread landing), not portable
  governance — does not warrant PDR-027 amendment.
- **Pending-graduations register refreshed** — `deferral-honesty-rule`
  graduated (removed); `feel-state-of-completion-preceding-evidence-of-completion`
  (parent pattern, 2/3) gained a falsifiability check on its
  trigger condition + a graduation-pull note linking to the
  landed PDR-026 discipline; `anticipated-surface-installed-then-empirically-unexercised`
  (2/3) gained falsifiability + an in-flight-test-bed note for the
  retired-but-not-deleted `workstreams/` folder experiment;
  `owner-mediated-evidence-loop-for-agent-installed-protections`
  (1/3) gained falsifiability + clarified routing-target as
  pattern + composition candidate with PDR-015 amendment;
  `default-retire-on-empty` clarified as command-rubric routing
  in `/consolidate-docs` (composition with parent pattern when
  bar fires) per the routing pattern's `pattern + rule` discipline.

Owner-paced, owner-gated per-file disposition was the explicit
session shape. Not a velocity session: the closing criterion was
honest closure of every open item — land, defer with named
trigger, or delete — no "partial complete".

(Subsequent entries in this same Amendment Log block appended at
the arc-close phase below.)

## [oak-open-curriculum-ecosystem] 2026-04-21 — Session 5 evaluate-and-simplify (Stage 1) + standing-decisions decomposition (Stage 2(b))

Session 5 of the staged doctrine-consolidation plan ran as a
mandatory two-stage sequence after the Session-4-close honest
question (*"are we building a valuable system or throwing energy
into theatre?"*) and the owner clarification that there was no
optionality (*"there is no alternative thread, we need this work
to be FINISHED, properly, carefully, fully, choosing long-term
architectural excellence at every point"*). Stage 1 was mandatory
evaluate-and-simplify; Stage 2 split into 2(a) outgoing triage
(deferred) and 2(b) standing-decisions decomposition (executed
under owner-corrected manufactured-budget intervention).

- **Stage 1 — evaluate-and-simplify (TIER-1 + TIER-2,
  owner-ratified)**:
  - **E1: workstream-layer collapsed** — workstream briefs
    archived to `workstreams/archive/`; PDR-027 + PDR-011
    amendments refactor the lane-state concept; lane state folded
    into thread next-session records. The `workstreams/` folder
    physically retained per owner-explicit experiment (see
    `repo-continuity.md § Pending` register entry for
    `anticipated-surface-installed-then-empirically-unexercised`
    in-flight test bed).
  - **E2: pending-graduations register pruned** to open items only
    (deleted 6 single-instance / absorbed entries; demoted 2
    same-session-cascade entries from Due to Pending under the
    tightened cross-session-independent-instance bar).
  - **E3: PDR-029 Class A.1 Layer 2 reclassified** as background
    grounding (not a dedicated register surface).
  - **E4: PDR-029 host-local section removed** — portable PDR is
    portable.
- **Stage 2(b) — standing-decisions decomposition** (10 items
  routed to proper homes via per-item Class A.1 firing; 3
  owner-ratified rewrites for items 5, 8, 9):
  - **PDR-031 (new)** — *Build-vs-Buy Attestation
    Pre-ExitPlanMode*. Codifies that any plan involving a
    significant new dependency, framework adoption, or build-vs-
    buy decision must record an explicit attestation in the plan
    body before exiting plan mode.
  - **PDR-011 amendment** — runtime tactical track cards
    git-tracked (operational convention captured as portable
    governance).
  - **PDR-015 amendment** — friction-ratchet discipline added;
    reviewer phases (intent vs close) explicitly aligned with
    different boundary-scope concerns.
  - **PDR-019 amendment** — *ADRs state WHAT, not HOW* (scope
    boundary tightened; HOW belongs in plan bodies and code).
  - **PDR-026 amendment** — *docs-as-definition-of-done*: a
    change is not landed until documentation invalidated by the
    change is also updated. Symmetric with the
    misleading-docs-are-blocking principle (next entry).
  - **New rule: `no-verify-requires-fresh-authorisation`** —
    `--no-verify` (or any equivalent hook-skip flag) MUST NOT be
    used without a freshly-given owner authorisation for the
    specific commit; prior authorisation does not carry forward.
    Canonical at `.agent/rules/no-verify-requires-fresh-
    authorisation.md` with Claude + Cursor adapter parity.
  - **principles.md additions** — *Owner Direction Beats Plan*
    (when owner direction conflicts with plan body, owner
    direction wins and the plan is updated same-session); *Misleading docs are blocking* (stale prescriptive text is
    how inherited framing propagates; update in same landing or
    block).
  - **Host-side amendment (Clerk temporal scope)** — Clerk through
    public-alpha temporal scope clarified on the host's relevant ADR
    (identifier tracked in the host repo's ADR index).
  - **Host-side amendment (continuity surfaces)** — parallel
    host-architecture log entry added for PDR-011 on the host-side
    continuity-surfaces ADR (the predecessor to PDR-011; PDR-011 is
    the portable form, the host ADR is the host-local record). See
    practice-index Concept ↔ ADR map.
- **Mid-close manufactured-budget intervention** — agent declared
  Stage 2 cancelled citing "budget consumed"; owner corrected:
  *"the budget is made up, so, step back and judge, what is
  _actually_ the best course of action here? Then step back
  again."* The intervention surfaced the pattern candidate
  `feel-state-of-completion-preceding-evidence-of-completion`
  (now at 2/3 cross-session independent instances after
  Session-4 theatre observation) and a falsifiable
  `deferral-honesty-rule` protection candidate (graduated in
  Session 6 — see entry above).
- **Identity registration** — `Pippin` (cursor / claude-opus-4-7)
  added to `memory-feedback` thread per additive-identity rule.
- **Stage 2(a) honestly deferred** to Session 6 for orthogonal-
  scope and dedicated-lens reasons (per the freshly-drafted
  deferral-honesty discipline). Reference-tier sweep plus
  principles.md char-count fitness debt also tracked as Due
  register items for Session 6 closing-session work.
- **Loop-closure observation** captured in napkin: this arc is the
  first where every link of the `capture → distil → graduate →
  enforce` pipeline (per the continuity-surfaces concept in PDR-011
  and its host-side ADR companion) fired in sequence
  within a single session — but every link except the final two
  required owner intervention to surface. The loop is
  **owner-mediated**, not autonomous; that is consistent with
  PDR-029's two-phase self-application framing.

Owner-approved per PDR-003 at Session 5 close.

## [oak-open-curriculum-ecosystem] 2026-04-21 — Session 4 tripwire install + PDR-029 "active means markdown-ritual" amendment

Session 4 of the Staged Doctrine Consolidation and Graduation plan landed
the Family-A + Family-B tripwire installs across two classes, plus a
load-bearing mid-session amendment to PDR-029 after owner metacognition
surfaced a platform-coupling bias in the original script-based shape.

- **PDR-029 Amendment Log (new 2026-04-21 entry)** — codifies that
  "active" tripwire layers are satisfied by **a ritual-moment markdown
  step that names the authoritative source to read**, not by code
  execution. Code is reserved for work an agent cannot reasonably
  perform by reading markdown. Structural enumeration is satisfied by
  the ritual instructing the agent to read the authoritative file — the
  file IS the structural source, the instruction prevents
  self-reporting. Platform parity is stronger under markdown-first.
  Class A.2 Layers 2 and 3 (gate, probe) continue to name "gate",
  "scanner", "probe" — these terms now refer to the **pattern of
  firing**, not to an implementation technology. Pattern candidates
  surfaced: `active-means-ritual-moment-not-code-execution` and
  `plan-body-framing-outlives-five-reviewers`.
- **Family A Class A.1 installs**:
  - Plan-body rule forward reference resolved — `.agent/rules/plan-body-first-principles-check.md`
    `PDR-NNN, pending` updated to cite PDR-029 as the governing PDR.
  - Standing-decision register surface authored at
    `.agent/memory/operational/standing-decisions.md` (the second
    complementary layer for Class A.1); `repo-continuity.md § Standing
    decisions` rewritten as a pointer to the register (no duplication).
  - `start-right-quick` + `start-right-thorough` extended to read the
    standing-decision register and `threads/README.md` in the grounding
    order.
  - AGENT.md `Memory and Patterns` section cites both new surfaces.
- **Family A Class A.2 installs** (documentation-first per the amendment):
  - Session-open identity-registration rule at
    `.agent/rules/register-identity-on-thread-join.md` with Claude +
    Cursor adapters.
  - Session-close identity-update gate installed as a documentation
    walkthrough in `/session-handoff` step 7c: four-step ritual walking
    the agent through thread enumeration from `repo-continuity.md §
    Active threads`, identity-row verification, and a "do not
    proceed" hard-gate clause. Step 7b extended to refresh both the
    per-thread next-session record AND the `Active identities`
    column at handoff.
  - Stale-identity audit installed as a documentation walkthrough in
    `/jc-consolidate-docs` step 7c: six-check audit (stale
    `last_session`, orphan threads, missing fields, expired track
    cards, duplicate rows, Active-threads ↔ next-session-file
    correspondence).
- **Family A platform-agnostic commit skill** (owner fold-in, Session 3
  close option b): canonical at `.agent/commands/commit.md` (repo
  portability-validator convention treats `jc-*` as command adapters,
  not skills). Enumerates `@commitlint/config-conventional`
  constraints inline at draft time (header-max-length, subject-case,
  type-enum) and specifies a pre-`git commit` format-check pass.
  AGENT.md Development Commands gains a "Commit Discipline" citation.
- **Family B meta-tripwires**:
  - `/jc-consolidate-docs` step 5 extended with a taxonomy-seam
    meta-check and a cross-plane path scan.
  - Pending-graduations register schema extended with an orphan-item
    signal (items with `graduation-target: other` that persist across
    two consecutive consolidations).
- **Cross-plane paths installed**:
  - `.agent/rules/executive-memory-drift-capture.md` authored with
    Claude + Cursor adapters — the `active → executive` path rule.
  - Pattern-library README extended with optional `cross_plane: true`
    frontmatter field.
  - Workstream-brief README extended with optional `executive-impact:`
    tag.
  - Napkin skill extended with optional `Source plane:` origin tag.
- **Observability-thread migration**: next-session record moved from
  the legacy singular operational-memory path to a thread-named
  next-session record. Thread identity block and Participating agent
  identities table added (with a retroactive row covering the prior
  observability-thread landing whose attribution predated the
  identity registry; concrete attribution forward from 2026-04-22).
  All inbound references updated. Closes the
  `observability-thread-legacy-singular-path` register item.
- **Distilled citation** added for
  `passive-guidance-loses-to-artefact-gravity` pattern in
  `distilled.md` and in `start-right-quick` Learning-loop surfaces.
- **Standing decision added**: *"Misleading docs are blocking."* When
  a decision, design, or doctrine amendment invalidates a passage in
  a plan, ADR, PDR, rule, or other durable document, update it in the
  same landing — do not defer. Stale prescriptive text is how
  inherited framing propagates. **Provenance**: surfaced mid-session
  by owner after the PDR-029 amendment left the plan body describing
  the pre-amendment script shape. The new standing decision was
  immediately self-applied — the plan body's Tasks 4.2.b/c/3 and
  Session 4 close block were rewritten the same landing. A
  `docs-adr-reviewer` close pass surfaced further stale prescriptions
  (in the newly-authored identity rule and three downstream plan
  surfaces) which were also fixed in the same landing.

Session 4 journey-as-learning note: the **two** PDR-029 amendments
arose from three owner-metacognition interventions in a single
session. Pass 1 (mid-session): five reviewers (Barney, code-reviewer,
test-reviewer, type-reviewer, config-reviewer) approved a TypeScript
script shape for the Class A.2 Layer 2 gate without questioning the
inherited "active = code" frame; all already-written code was undone
and reshaped documentation-first. Pass 2 (docs-adr-reviewer close):
downstream surfaces still prescribed the killed script shape;
*"Misleading docs are blocking"* standing-decision-candidate was
raised and self-applied against the same session's plan body. Pass 3
(late close): `standing-decisions.md` itself was surfaced as a misc
bucket — *"standing decision" is not a category distinct from ADR /
PDR / rule / principle / plan-local meta-decision_*. The file was
deleted; its contents decompose into proper artefact homes (tracked
as Due register items for Session 5). PDR-029 Class-A.1 Layer-2
prescription retracted in a second Amendment Log entry — A.1 Layer 2
is the existing foundation-directive grounding (ritual-moment
markdown-reading active layer per the first amendment), not a
dedicated register surface. Pattern candidate
`plan-body-framing-outlives-reviewers` now at three instances this
session → moved from pending to due in the register.

Owner framed this explicitly as valuable discovery, not wasted effort
— the three-pass cascade is how structural misframes surface. Owner
repeated the principle *"always choose long-term architectural
excellence over short-term expediency"* verbally during the session;
the repetition is signal that inline prose doctrine is insufficiently
active (`principles.md § Architectural Excellence Over Expediency`
was not firing) — captured as a pattern candidate.

**Fourth metacognition pass at close** (2026-04-21, after the
three that drove the PDR-029 amendments + standing-decisions
retraction): owner asked *"are we building a valuable system or
throwing energy into theatre?"* The question surfaced that (a)
Session 4 produced substantial doctrine but zero empirical
firing evidence, (b) the Session 4 agent missed the linked
authoritative `operational-awareness-continuity.md` workstream
brief despite the thread record citing it, and (c) the six
pattern candidates generated this session plus the two PDR-029
amendments together represent a doctrine-velocity signal, not
a progress signal.

**Fifth metacognition pass at close** (2026-04-21, immediately
following pass 4): agent initially reframed Session 5 as a
"choice point" between two postures — treating the owner's
honest-question concern as informational optionality rather than
as directional redirect. Owner clarified: *"there is no
alternative thread, we need this work to be FINISHED, properly,
carefully, fully, choosing long-term architectural excellence at
every point."* Session 5 reframed (again, same close) as a
**mandatory sequence**: stage 1 evaluate-and-simplify first (close
OAC Phase 4, delete-bias simplification pass, first-principles
check), stage 2 original Session 5 extension runs only if stage
1 closes with budget remaining. Thread does not switch. Pattern
candidate captured: **`treating-owner-concern-as-information-
rather-than-direction`** — when owner surfaces concern about
direction, they are redirecting, not offering options; framing
the concern as a "choice point" is agent hedging rather than
acting.

Owner-approved per PDR-003 at Session 4 close.

## [oak-open-curriculum-ecosystem] 2026-04-21 — Session 3 doctrine bundle: threads/identity, executive-memory feedback loop, perturbation-mechanism bundle, plane-tag vocabulary, and PDR-011/PDR-026 amendments

Session 3 of the Staged Doctrine Consolidation and Graduation plan
landed a coherent six-artefact doctrine bundle under bundle rhythm
(owner-chosen at session open: author all → review all → apply in
order → sign-off). Owner-approved per PDR-003.

- **PDR-027 (new)** — *Threads, Sessions, and Agent Identity*. Names
  the **thread** as the continuity unit (named stream of work
  persisting across sessions, potentially touched by multiple
  agents); names the **session** as a time-bounded agent occurrence
  that participates in one or more threads. Specifies the identity
  schema (`platform`, `model`, `session_id_prefix`, `agent_name`,
  `role`, `first_session`, `last_session`) with `platform + model
  + agent_name` as the identity key. Codifies the **additive-identity
  rule**: joining a thread adds an identity row; never overwrites.
  Clarifies that PDR-026's landing commitment is per-thread-per-
  session.
- **PDR-028 (new)** — *Executive-Memory Feedback Loop*. Closes the
  loop gap on write-once catalogue surfaces by requiring a
  **drift-detection** section (`Last verified accurate` +
  `Known drift / pending update`) on each executive-memory
  surface, with lookup-time verification and drift capture.
  Introduces the **plane-origin tag** `Source plane: <plane>` as
  the napkin-entry graduation channel into the pending-graduations
  register. Extends consolidation with a **cross-plane scan**
  step that aggregates tagged observations. Portably defines
  the pending-graduations register as the host's graduation-
  candidate aggregation surface. Composes with the capture →
  distil → graduate → enforce pipeline (PDR-011) without
  weakening graduation bars.
- **PDR-029 (new)** — *Perturbation-Mechanism Bundle*. Promotes
  three perturbation mechanisms (first-principles prompt,
  standing-decision register, non-goal re-ratification) from
  passive register entries to **active tripwires** with named
  firing cadences per the Heath-brothers tripwire framing
  (*Decisive* ch. 9, *Switch* ch. 8). Defines **Family A** for
  the `passive-guidance-loses-to-artefact-gravity` failure mode
  in two classes — Class A.1 (plan-body inherited framing; two
  layers) and Class A.2 (agent-registration/identity discipline;
  three layers: session-open rule + session-close gate with
  structural thread enumeration + stale-identity health probe).
  Defines **Family B** meta-tripwires for memory-taxonomy seams
  (per-consolidation meta-check, accumulation-triggered seam
  review, orphan-item signal). Makes **platform parity
  load-bearing**: every Family A rule requires canonical +
  Claude adapter + Cursor adapter + AGENT.md citation; every
  Family A probe requires platform-neutral inputs or explicit
  cross-platform parity. Self-application is explicit
  (two-phase: ratify then install; install session closes the
  exposure window).
- **PDR-030 (new)** — *Plane-Tag Vocabulary*. Unifies the two
  plane-aware tags introduced by the bundle into a small fixed
  vocabulary with two facets: **origin** (`Source plane:
  <plane>` inline on capture-stage entries) and **span**
  (`cross_plane: true` frontmatter on graduation-stage
  artefacts). Conditional on multi-plane memory organisation.
  New plane-prefixed tags require PDR amendment — the friction
  is the point. Authored in-bundle after the Session 3
  docs-adr-reviewer pass surfaced the vocabulary-fragmentation
  risk; owner directed the codification rather than deferring.
- **PDR-011 amendment (2026-04-21)** — continuity unit named
  explicitly as the **thread** (per PDR-027), not the session.
  Pipeline reframed as *thread-scoped at the upper lifecycle,
  session-scoped at the lower lifecycle*: capture within a
  session on a thread; distil → graduate → enforce across
  sessions within and across threads. Continuity contract
  extended to permit per-thread next-session records. Pipeline
  stages and split-loop model unchanged.
- **PDR-026 amendment (2026-04-21)** — landing commitment
  clarified as **per-thread-per-session**: a session commits to
  landing ONE thread's target; cross-thread spread is
  anti-pattern. Session-open structure updated to name the
  thread alongside the landing target; non-participating
  threads declared explicitly. Opportunistic structural fix:
  `Host-local context` moved from top-level H2 into a `## Notes`
  section and a `### Graduation intent` subsection added,
  matching the convention used by sibling PDRs.
- **README index** updated for PDR-026..PDR-030.
- Mid-cycle review discipline: `docs-adr-reviewer` dispatched
  on the bundle before owner review; supplementary pass
  dispatched on PDR-030 and the PDR-026 refactor. Findings
  applied to tighten cross-references, concept definitions
  (pending-graduations register, standing-decision register),
  and portability posture. Two OWNER-DECISION items surfaced
  by the supplementary pass (OD-3: span-tag frontmatter hedge;
  OD-4: migration-boundary mechanism) were accepted as-drafted
  (frontmatter canonical; migration boundary soft); addressable
  via amendment if tightening becomes load-bearing.

**Host-local downstream work scheduled**: Family A Class A.1
read-trigger surface (`standing-decisions.md`) and Class A.2
three tripwire layers install in Session 4 of the Staged
Doctrine Consolidation and Graduation plan. Family B layers
install same session. PDR-028 executive-memory drift-detection
surfaces install in Session 4 as well.

## [oak-open-curriculum-ecosystem] 2026-04-21 — Artefact Map row for `.agent/memory/` refreshed to three-mode taxonomy

- **practice.md Artefact Map** row for `.agent/memory/` rewritten
  from a single-thing description to explicitly enumerate the
  three modes (`active/` learning-loop; `operational/` continuity;
  `executive/` organisational contract) with their read triggers
  and refresh cadences. Cites `.agent/memory/README.md` for the
  full specification. Landed as Task 1.5 of the Staged Doctrine
  Consolidation and Graduation plan, Session 1; standing decision
  from 2026-04-21 (three-plane memory taxonomy RATIFIED;
  three-plane memory taxonomy PORTABLE) governs the frame.
- Owner-approved per PDR-003.

## [oak-open-curriculum-ecosystem] 2026-04-19 — PDR-025 Quality-Gate Dismissal + Compressed-Labels Principle Extended to Document-Structure Layer

- **PDR-025** graduates the distilled rule "all gates blocking, no
  'pre-existing' exceptions" into a full PDR covering quality-gate
  dismissal discipline. Three failure modes named: pre-existing
  dismissal; "no new issues" rationalisation; undocumented CI
  exception-lists. Decision: every gate failure routes to in-scope
  fix or a named lane with acceptance + owner + trigger; "pre-
  existing" is metadata, not a dismissal; CI exception-lists are
  tracked lanes, not shadow gates. Related to PDR-008 (gate
  naming), PDR-012 (findings routing), PDR-017 (workaround
  hygiene), PDR-020 (check-driven development) — composes without
  replacing.
- **practice-lineage.md** Active Learned Principle
  `Compressed neutral labels smuggle scope and uncertainty`
  extended to cover the document-structure layer as a third
  sibling (alongside review and planning). Trigger: 2026-04-19
  observability plan reshape surfaced a dual-frame drift trap
  (historical §Phase N headers + new §Execution Waves table + per-
  lane inline notes forming three authoritative frames for the
  same ordering). Document-structure layer instances go to the
  new `.agent/memory/active/patterns/collapse-authoritative-frames-when-settled.md`.
- Distilled graduation (2026-04-19 pass): 1 entry pruned
  (`All gates blocking, no "pre-existing" exceptions` → PDR-025);
  1 entry refined (`@ts-expect-error` narrowed to emphasise test-
  design scope distinct from PDR-020's RED-phase framing); 1
  watchlist entry added (forward-pointing planning references need
  "planned, not yet code" markers — single-instance hold pending
  cross-session validation).
- Host-local memory: three new patterns in `.agent/memory/active/patterns/`:
  `stage-what-you-commit.md` (2 cross-session instances — git
  index as durable state); `foundations-before-consumers.md`
  (owner-approved — multi-emitter plan wave ordering);
  `collapse-authoritative-frames-when-settled.md` (owner-approved
  — companion to the extended compressed-labels principle).
- **Fitness — Core trinity limits raised, deferred refinement
  acknowledged.** Step-9 fitness check surfaced three hard-zone
  Core trinity files (practice-bootstrap, practice-lineage,
  practice.md) alongside the three known-deferred directives.
  Per owner direction ("raise somewhat, not totally; defer full
  refinement and reflection of the Core to another session"),
  limits raised modestly with ~10% headroom over current content:
  practice-bootstrap `fitness_line_target` 590 → 680 /
  `fitness_line_limit` 750 → 830 / `fitness_char_limit` 31000 →
  40500; practice-lineage 590 → 680 / 725 → 830 / 36000 → 48500;
  practice.md `fitness_char_limit` 23000 → 29000 (lines unchanged).
  Practice.md prose-line-width violation at line 201 fixed by
  wrapping. Trinity files now soft-zone, not hard. Full refinement
  (compression, graduation, split decisions) deferred to a future
  dedicated session. Post-raise strict-hard state: three hard items
  matching the known-deferred AGENT.md / principles.md /
  testing-strategy.md — no new hard violations introduced.

## [oak-open-curriculum-ecosystem] 2026-04-18 — PDR-024 Vital Integration Surfaces + Consolidate-Docs Upstream-Review Wiring

- **PDR-024** names the vital bidirectional integration surfaces
  between repo and Practice Core as required, not optional. Five
  categories: (A) Core→Repo orientation — entry-point chain,
  practice-index bridge, start-flow skills, pattern discovery skill,
  rule activation; (B) Repo→Core feedback — capture, refinement,
  graduation, upstream Core review, Practice Box inbound, ephemeral
  exchange outbound; (C) Bootstrap / hydration / transplantation
  genesis paths; (D) Cross-cutting canonical contracts —
  artefact architecture (PDR-009), gate naming (PDR-008), specialist
  pattern (PDR-010), continuity surfaces (PDR-011), ecosystem
  tooling (PDR-006); (E) Defensive integrations — owner-edited
  foundations (PDR-003), pedagogical reinforcement (PDR-002),
  explorations tier (PDR-004). A Practice instance missing any vital
  surface is structurally present but inert (Practice Maturity
  Level 1).
- `consolidate-docs` command wired for PDRs and the new Core
  surfaces: step 5 (pattern extraction) distinguishes three
  destinations by substance shape (memory/patterns instances vs
  practice-core/patterns general abstractions vs PDR-shaped
  governance); step 7a (doctrine scan) now scans for ADR- AND
  PDR-shaped doctrine with adopter-scope test; step 7b (graduation
  destinations) names PDRs + practice-core/patterns as first-class
  homes; step 8 NEW — upstream Core review surfaces contradiction,
  extension, refinement, supersession, and drift candidates against
  existing Core for owner approval; step 10 (practice exchange)
  updated per PDR-007 outgoing-narrowing.
- `session-handoff` command now cites PDR-011 alongside the host-side
  continuity-surfaces ADR (see practice-index Concept ↔ ADR map).
- `skills/patterns/SKILL.md` updated to point at both
  practice-core/patterns (general abstractions, first) and
  memory/patterns (instances, second); notes Practice-governance
  substance lives in PDRs, not patterns.
- `practice-verification.md` Bootstrap Checklist: item 9 cites
  PDR-008 canonical gate names; item 11 cites PDR-009 portability;
  new item 13 + new §Vital Integration Surfaces section enumerates
  every required surface from categories A, B, D, E per PDR-024.
- `practice.md` §Minimum Operational Estate gains §Vital Integration
  Surfaces subsection describing the bidirectional flow structure
  and linking PDR-024 + the verification checklist. §Self-Teaching
  Property refined to note dependency on Category A orientation
  surfaces.
- `practice-lineage.md`: new Learned Principle "Integrations must be
  named to be verified" added to Active Principles. §Growing a
  Practice cold-start gains step 11 verifying every vital surface
  from PDR-024.
- Distilled graduation: 9 entries pruned (substance graduated to
  PDRs 012-023 in the preceding session).

## [oak-open-curriculum-ecosystem] 2026-04-18 — PDR-007 Core Contract Change + Batch Practice-Governance PDRs

- **PDR-007** redefined the Practice Core contract from "eight files"
  to "a bounded package of files plus required directories." Added
  two first-class Core directories: `decision-records/` (absorbing
  the former `.agent/practice-decision-records/` peer) and
  `patterns/` (for general ecosystem-agnostic abstract patterns
  synthesised from specific instances).
- **PDR-008** codified canonical quality-gate naming across the
  Practice network — convention: bare = verify, `:fix` = apply,
  `:ci` = non-mutating CI form; `check` aliases `check:fix` as the
  one deliberate ergonomic exception.
- **PDR-009** codified canonical-first cross-platform agent
  architecture: canonical content in `.agent/` + thin platform
  adapters + entry points, with activation triggers distinct from
  policies.
- **PDR-010** codified the domain specialist capability pattern:
  four-layer structure (reviewer + skill + rule + optional
  operational tooling), agent classification taxonomy
  (domain_expert / process_executor / specialist), three operational
  modes (explore / advise / review), and the inverted-hierarchy
  variant for proportionality reviewers.
- **PDR-011** codified continuity surfaces and the surprise
  pipeline: three types of continuity (operational / epistemic /
  institutional), split-loop workflow (session-handoff vs
  consolidate-docs with consolidation gate), named continuity
  contract, surprise pipeline (capture → distil → graduate →
  enforce).
- **PDR-012 through PDR-023** batch-authored as Practice-governance
  decisions, absorbing ~29 Practice-governance patterns from
  `memory/active/patterns/` into coherent grouped PDRs: review-findings
  routing, grounding and framing, consolidation/knowledge-flow,
  reviewer authority and dispatch, claim propagation and reference
  quality, workaround hygiene and fix-at-source, planning
  discipline, ADR scope by reusability, check-driven development,
  test validity, governance enforcement scanners, documentation
  structure. Instance files remain in `memory/active/patterns/` with
  `related_pdr: PDR-NNN` frontmatter pointing at the general form.
- `.agent/practice-context/outgoing/` sharpened per PDR-007 to
  ephemeral exchange only: 12 PDR-shaped topic notes deleted
  (substance now in PDRs), `outgoing/patterns/` subdirectory
  retired (pattern exchange folds into Core travel), 4 files moved
  to `.agent/reference/` (host-local), 1 absorbed into the
  practice-core/patterns/ README.
- Trinity files updated to describe the new Core contract; Pattern
  Exchange section in `practice-lineage.md` rewritten to describe
  PDR/pattern travel as Core content.

## [oak-open-curriculum-ecosystem] 2026-04-18 — Transplantation + Generalisation Discipline + Portability Gradient

- **PDR-005 Wholesale Practice Transplantation** recorded as the third
  genesis scenario (alongside cold-start hydration and plasmid
  integration). Names the portability gradient vocabulary
  (fully-portable / portable-with-adaptation / hybrid / local); the
  classification-first three-phase process (manifest exploration →
  execution → four-audit close); and success criteria stronger than
  cold-start's (foreign-antigen audit, completeness audit, cohesion
  audit, manifest-closure audit).
- **PDR-006 Dev Tooling Per Ecosystem** recorded (same day) naming
  leading-edge reference repos and the nomination / supersession
  discipline.
- `practice-lineage.md` additions:
  - Two new Active Learned Principles: **generalise where
    generalisation doesn't cost utility** (naming the depth
    parameter of knowledge-flow extraction; specifying the context-
    test); **portability is a gradient, not a binary** (the
    gradient vocabulary consumed by PDR-005).
  - New §Three genesis scenarios sub-section in Growing a Practice,
    naming cold-start, plasmid integration, and wholesale
    transplantation, with pointers to PDR-005 for transplantation.
- `practice-bootstrap.md` adds the **Transplant Manifest** template
  as a specialised exploration shape, with frontmatter variant,
  gradient-classification table format, and the four-audit checklist.
- First use of the explorations tier established earlier today:
  `docs/explorations/2026-04-18-depth-of-generalisation-in-pattern-extraction.md`
  tests the generalisation discipline against three patterns
  extracted today and concludes with Option C (pointer annotations
  now, consolidation at next pass).
- Two existing patterns
  (`findings-route-to-lane-or-rejection.md`,
  `nothing-unplanned-without-a-promotion-trigger.md`) carry new
  `informs_deeper_pattern: no-smuggled-drops (pending consolidation)`
  frontmatter, making the deeper pattern discoverable before the
  consolidation executes.
- Motivation: the owner observed that wholesale transplantation has
  been performed manually several times and produces "surprise
  leftovers, incomplete transitions, contradictions" — a pattern
  indicator that codification is needed. The observation also
  surfaced a companion claim: Practice items that look ecosystem-
  specific are sometimes under-generalised extractions from their
  origin instance. Both observations produce Active Principles and
  the two PDRs; the generalisation discipline reduces the ecosystem-
  specific-orphan problem that transplantation would otherwise have
  to fix retroactively.

## [oak-open-curriculum-ecosystem] 2026-04-18 — Explorations as Durable Design-Space Tier + Active Principles Graduation

- Added **explorations** as a named documentation tier in the Practice
  Core. Explorations sit sideways between napkin (ephemeral
  observation) and ADR (committed decision) — option-weighing
  design-space documents that inform ADRs or plans without being
  refined rules. The tier filled a documentation gap: between
  captured observations and committed decisions there was previously
  no named home for durable research that hadn't yet crystallised
  into a decision. Host-repo convention: `docs/explorations/` with
  timestamped filenames.
- `practice.md` updates: Three Audiences renamed to **Five
  Audiences** with a new row for the Explore stage; Artefact
  Locations adds `docs/explorations/`; Artefact Map adds entry for
  host-repo explorations home; rationale paragraph added explaining
  explorations sit sideways to the main knowledge flow.
- `practice-lineage.md` updates: six new Active Principles captured —
  findings-route-to-lane-or-rejection (review-layer no-smuggled-drops);
  nothing-unplanned-without-a-promotion-trigger (planning-layer
  sibling); compressed-neutral-labels-smuggle-scope (generalisation
  across stretch/deferred/follow-up); implicit-architectural-intent-
  is-not-enforced-principle (naming is the upgrade path); explorations-
  sit-between-observation-and-decision (the new tier's principle
  form). Three new Always-Applied Rules: findings routing; planning
  trigger discipline; compressed-label correction.
- `practice-bootstrap.md` updates: new section **Design-Space
  Explorations** with required frontmatter, document shape,
  relationship to other tiers, creation triggers, and cross-repo
  exchange notes.
- PDR-004 recorded: Explorations as Durable Design-Space Tier. The
  PDR captures why the tier warrants Core-level naming and carries
  the graduation intent (stable concepts integrate into the Core
  trinity as refinements).
- Motivation: the receiving session established
  `docs/explorations/` to fill a real gap while reframing a
  single-branch observability expansion into a project-wide five-
  axis principle. The reasoning trail that shaped the reframe would
  not have survived the session without a durable home. Naming the
  tier in the Core makes the innovation portable.

## [oak-open-curriculum-ecosystem] 2026-04-17 — Practice Decision Records as Third Peer Directory

- Introduced a new peer directory alongside `.agent/practice-core/`
  and `.agent/practice-context/`: `.agent/practice-decision-records/`.
  Practice Decision Records (PDRs) capture authoritative decisions
  that govern the Practice itself — its structure, its doctrine, its
  own governance — as distinct from decisions that govern a host
  repo's product architecture.
- Motivation: decisions that govern a portable Practice must travel
  with it. Placing Practice-governance decisions in a host repo's
  product-ADR folder fails the travel test. The new peer directory
  preserves the eight-file Core contract while giving Practice
  doctrine a portable home.
- The arrangement is provisional. The intent is that stable PDRs
  integrate into the Core plasmid trinity as refinements over time;
  the PDR directory is a staging ground, not a permanent fixture.
- Wired into the Core entry points (`README.md`, `index.md`) and
  the verification companion (`practice-verification.md`) as an
  optional peer directory. The Core itself remains the eight-file
  package.
- First three PDRs recorded in the new directory:
  - PDR-001 — Location of Practice Decision Records (self-
    referential meta-decision that establishes the directory).
  - PDR-002 — Pedagogical Reinforcement in Foundational Practice
    Docs (substantive doctrine: cross-document rule repetition in
    foundational documents is deliberate reinforcement, not
    duplication).
  - PDR-003 — Sub-Agent Protection of Foundational Practice Docs
    (operational enforcement: sub-agents MUST NOT edit foundational
    documents; records the rationale that host-repo permission
    rules can now cite).
- Deferred: retroactive migration of existing Practice-governance
  decisions from host-repo product-ADR folders into the PDR
  directory. Migration touches cross-references in rule files and
  is a separate decision.

## [oak-open-curriculum-ecosystem] 2026-04-05 — Concept Exchange, ADR Bootstrap, Self-Containment

- Promoted "concepts are the unit of exchange" as a foundational
  principle in practice.md Philosophy section. The Practice learns,
  teaches, compares, and evolves at the concept level — not the file or
  name level. The knowledge flow extracts concepts from instances;
  Practice exchange compares concepts across repos.
- Promoted "substance before fitness" as a foundational principle
  (amended 2026-04-26 to "learning before fitness"). Concepts must be
  written at the weight they deserve first; fitness limits are
  post-writing health signals, not learning constraints.
- Added Architectural Decision Records section to practice-bootstrap.md:
  portable ADR template, lifecycle states, learning loop connection.
  ADRs are the graduation target of the knowledge flow.
- Strengthened self-containment: travelling content must carry the
  concept itself (what, how, why), not a pointer to where a host repo
  documents it. A descriptive name is better than an opaque number, but
  a name alone is still a pointer — the substance must travel.
- Removed all host-repo-specific ADR references from Practice Core
  files (6 occurrences of the host's three-zone-fitness-model ADR
  identifier across 3 files, replaced with concept descriptions).
- Reframed Integration Flow step 3 to operate at the concept level:
  "compare at the concept level, not file-by-file."
- Compressed redundant content across practice.md, practice-bootstrap.md,
  and practice-lineage.md to accommodate new material within fitness
  limits — holistically, after writing, not during.

## [oak-open-curriculum-ecosystem] 2026-04-03 — Operational Estate and Provenance UUID Migration

- Migrated `provenance.yml` from sequential `index` integers to UUID v4 `id`
  fields across all three chains (63 existing entries + 3 new entries).
  Eliminates implied hierarchy and merge-conflict risk during plasmid exchange.
  Updated field specification in practice-lineage.md.
- Added Minimum Operational Estate section to practice-bootstrap.md: defines
  6 mandatory surface categories (core+bridge, memory, continuity host,
  planning scaffold, platform truth, validators) that must exist beyond the
  Core 7 files for a self-sufficient hydration
- Added Claimed/Installed/Activated Audit section to practice-bootstrap.md:
  three-state verification model ensuring surfaces are not just claimed but
  actually installed and activated on a fresh checkout
- Added Fresh-Checkout Acceptance Criteria to practice-bootstrap.md: 6 things
  a fresh-checkout agent must do without consulting the source repo
- Extended Post-Installation Health Check with continuity-host existence,
  bridge truthfulness, and runtime smoke checks (three proof modes: presence,
  parity, runtime)
- Added Continuity Contract subsection to practice-bootstrap.md Skills: host
  surface as verification target, contract fields, surprise pipeline, split
  between session-handoff and consolidate-docs
- Added cross-platform integration order and policy-spine authority hierarchy
  to the Artefact Model section
- Extended Ecosystem Survey with deliberate-omission protocol: absent concepts
  must be recorded in live surfaces with rationale, not just changelogs
- Added forward reference to Fresh-Checkout Acceptance Criteria near the top
  of practice-bootstrap.md for hydration orientation
- Strengthened continuity-host wording in practice.md: the host is a
  verification target, not just a description; prompts are one valid option
- Added Minimum Operational Estate pointer and Claimed/Installed/Activated
  reference to practice.md
- Added 3 new Active Learned Principles to practice-lineage.md: hydration
  verifies operations not just structure, deliberate absences must live in
  operational surfaces, canonical source before activation always
- Extended practice-lineage.md Integration Flow step 8 with operational
  surface audit clause
- Extended practice-lineage.md hydration steps 8-9 with deliberate-omission
  and claimed/installed/activated requirements
- Added 3 operational validation checks (7-9) to practice-lineage.md with
  explicit static/operational distinction
- Integrated 8 incoming practice-context files from agent-collaboration
- Split practice-bootstrap.md: extracted verification material (bootstrap
  checklist, health check, minimum operational estate,
  claimed/installed/activated audit, fresh-checkout acceptance criteria) into
  new `practice-verification.md` — 8th Practice Core file. The split gives
  verification proper weight as a distinct lifecycle phase
- Deduplicated continuity host description in practice.md: reduced to
  summary with pointer to practice-bootstrap.md §Continuity Contract
- Promoted two Active Principles to axiom tier: "Architectural excellence
  over expediency" and "Apps are thin; libraries own domain logic" — both
  already stated in the universal principles blueprint
- Updated all "seven files" references to "eight files" across the Core

## [oak-open-curriculum-ecosystem] 2026-04-03 — Continuity Promotion and Platform-Config Doctrine

- Promoted the split-loop continuity model into the portable Core:
  `session-handoff` is now a required command, prompts explicitly carry live
  continuity contracts, and OCE now records that ordinary continuity
  and deep convergence are separate loops
- Promoted the platform-configuration doctrine into the portable Core:
  tracked project settings define the agentic system contract, gitignored local
  settings are additive overrides, and portability checks must validate
  authorisation parity as well as wrapper presence
- Tightened reviewer guidance so UI-heavy repos may install a browser-facing
  reviewer cluster (for example accessibility, design-system, and
  component-architecture reviewers) rather than relying on one generic code
  reviewer for rendered output

## [oak-open-curriculum-ecosystem] 2026-04-01 — Consolidation Workflow Evolution

- Added full abstract Consolidation Workflow section to practice-bootstrap.md
  (the Knowledge Flow's central mechanism now travels with the Practice as an
  operational workflow, not just a conceptual description)
- Renamed "Code Patterns" to "Reusable Patterns" to reflect all learning types:
  process, architecture, structural, behavioural, agent operational,
  domain-specific
- Updated consolidation command summary in the Required Commands table to
  mention incoming practice box integration and outgoing practice context
  broadcast
- Compressed the Distillation subsection into a brief reference that points to
  the new Consolidation Workflow section

## [oak-open-curriculum-ecosystem] 2026-04-01 — Learning Loop Refinement

- Absorbed the distillation skill into the consolidation command as an
  inline step. Distillation had exactly one consumer (consolidation step 6)
  and did not warrant independent extraction as a skill
- Added explicit graduation criteria for distilled.md entries: stable,
  natural home exists, target doc has capacity
- Made fitness management active in the consolidation command: analyse,
  refine, split, or extend files at or approaching their ceiling
- Removed "not yet matured into settled practice" barrier language — agent-
  operational content is what the Practice is for
- Updated all Practice Core references from "the distillation skill" to
  "the consolidation command" or conceptual "distillation" process
- Deleted canonical distillation skill and all platform adapters

## [oak-open-curriculum-ecosystem] 2026-03-23 — Practice Convergence Remediation

- Clarified hook-runtime wording in the portable Core: hook enforcement uses a
  repo-local script surface (`scripts/` or `tools/` as appropriate), not a
  hard-coded directory name
- Clarified the portable fitness doctrine: the trinity files carry all three
  ceilings, while other docs declare only the dimensions their role needs and
  validators check only declared dimensions
- Clarified that advisory hook types can stay documented-only when equivalent
  grounding or quality-gate reminders already exist elsewhere in the local
  Practice
- Synced outgoing support notes to the live implementation state: promoted the
  cross-platform surface integration guide, added a Claude Code hook activation
  note, and refreshed the fitness artefacts so they match the live repo-wide
  validator

## [oak-open-curriculum-ecosystem] 2026-03-23 — Deep Integration of a Round-Trip

- Integrated 8 evolution rounds from two Practice instances
- Adopted provenance.yml extraction (7th Practice Core file)
- Adopted fitness key rename: `fitness_ceiling` → `fitness_line_count`,
  `fitness_ceiling_chars` → `fitness_char_count`,
  `fitness_max_prose_line` → `fitness_line_length`
- Adopted "strict and complete, everywhere, all the time" as explicit
  universal principle
- Adopted Learned Principles tiering (axioms vs active)
- Adopted session priority ordering, plan readiness levels, code-pattern
  exchange mechanism, and Code Pattern Exchange section
- Preserved local "architectural excellence over expediency" and "apps are
  thin; libraries own domain logic" as Active learned principles
- Re-added Practice Maturity diagnostic framework (4 levels)
- Added `.github/` to recognised platform adapter families
- Retained `.agent/prompts/` for handover prompts (valid local adaptation
  distinct from the prompts-to-skills migration for generic workflows)

## [a Practice instance] 2026-03-23 — Prompts-to-Skills Migration and Core Cohesion

- Removed "prompts" as a separate artefact category from the portable Core.
  Session-entry workflows (start-right-quick, start-right-thorough, go) now
  live as canonical skills in `.agent/skills/`, with thin command and platform
  skill wrappers. The workflow diagrams, artefact lists, integration flow
  steps, ecosystem survey, bootstrap checklist, and validation sections all
  updated to reflect this
- Added "Session workflows must be state-free" as a learned principle: session
  skills must not carry per-session content (specific plan names, tranche
  status, active/archive state). They reference plan-discovery surfaces and
  let those own the mutable state
- Added readme-as-index code pattern to the exchange pack: plan-directory
  READMEs are pure indexes, plan content lives in `.plan.md` files

## [a Practice instance] 2026-03-23 — Fitness Constraint Reflow and Rename

- Renamed fitness frontmatter keys for clarity: `fitness_ceiling` to
  `fitness_line_count`, `fitness_ceiling_chars` to `fitness_char_count`,
  `fitness_max_prose_line` to `fitness_line_length`
- Reflowed all prose in the trinity files and directive files to the
  100-character line length limit
- Recalibrated line count ceilings to accommodate reflowed prose:
  line counts increase with narrower lines but character counts
  (the honest volume constraint) are unchanged

## [a Practice instance] 2026-03-23 — Hooks and Fitness Universalisation

- Added hook guardrails to Practice Core: hooks row in artefact model table
  (`practice-bootstrap.md`), hooks description in Tooling section
  (`practice.md`). Hooks follow the canonical-first pattern: policy in
  `.agent/hooks/`, shared runtime in `tools/`, thin native activation.
- Extended three-dimension fitness constraint from trinity-only to all files
  carrying a fitness function. Updated doctrine in `practice-lineage.md` and
  `practice.md`.

## [a Practice instance] 2026-03-23 — Practice Core Structural Reform

- Extracted per-file provenance chains from trinity frontmatter into
  `provenance.yml` — a new seventh file in the Practice Core package.
  Trinity frontmatter now carries a pointer (`provenance: provenance.yml`)
  instead of the full array.
- Adopted three-dimension fitness constraints from oak-open-curriculum-ecosystem: line
  count (`fitness_ceiling`), character count (`fitness_ceiling_chars`), and
  prose line width (`fitness_max_prose_line`). All measure content only —
  frontmatter is excluded. The three dimensions form a constraint triangle
  that prevents gaming any single dimension.
- Introduced Learned Principles tiering: **axioms** (one-line, validated across
  3+ repos) and **active** principles (recent, with teaching narrative).
  Promotion happens during consolidation.
- Added Growth Governance section documenting provenance extraction and
  principles tiering as negative-feedback mechanisms.
- Deduplicated Meta-Principles from practice.md (replaced with cross-reference
  to the canonical list in practice-lineage.md §Learned Principles).
- Compressed validation scripts, sub-agent template, Practice Index template,
  and command adapter examples to structural specifications.
- Updated all "six files" references to "seven files" across the Core.

## [a Practice instance] 2026-03-23 — Practice Innovation Write-Back

- Added code-pattern exchange mechanism to the portable Core: template in
  `practice-bootstrap.md`, exchange guidance in `practice-lineage.md` and
  `practice.md`, consolidation step in the consolidation command
- Added four learned principles: repo-state enforcement needs its own proof
  layer; four kinds of truth; entry surfaces degrade by default; RED-first
  applies to repo-state enforcement
- Added session priority ordering (bugs → unfinished → new) to the portable
  bootstrap and the start-right command specification in lineage
- Added plan readiness levels (decision-complete vs session-entry-ready) to
  the bootstrap artefact model
- Added reference/research estate split guidance to the bootstrap
- Packaged 6 cross-repo-applicable code patterns into
  `.agent/practice-context/outgoing/patterns/`
- Added two new outgoing notes: multi-strand planning pattern and repo-audit
  as Practice enforcement

## [a Practice instance] 2026-03-23 — Strict Completeness and Exchange-Pack Guidance

- Promoted "strict and complete, everywhere, all the time" from local doctrine
  into the portable Practice Core blueprint and bootstrap guidance
- Clarified in the portable testing philosophy that complete proof belongs in
  the correct layer, not only in tests
- Added the learned pattern that Practice Context outgoing works best as an
  indexed support pack with note types separated by responsibility

## [a Practice instance] 2026-03-22 — Strict-and-Complete Tenet

- Added "strict and complete, everywhere, all the time" as explicit local canon
  rather than leaving strictness as an implied style preference
- Clarified that type precision is one of the clearest concrete expressions of
  this tenet
- Threaded the tenet into the testing doctrine so strictness means complete
  proof in the correct layer, not collapsing every proof type into tests

## [a Practice instance] 2026-03-22 — Test Boundary Clarification and Repo Audit Split

- Clarified that tests exist to prove behaviour and code-level engineering
  correctness, not to police tracked repo state or file layout
- Split static repo checks out of `pytest` into a dedicated repo-audit step so
  filesystem, text-estate, and wrapper-parity concerns use the correct tool
- Updated the local doctrine and quality-gate sequence to model repo audits as
  distinct from tests

## [a Practice instance] 2026-03-21 — Cross-Platform Surface Contract and Evidence Boundary

- Added a local cross-platform surface matrix as the operational contract for
  supported and unsupported platform mappings
- Clarified across the portable Core that `.agents/skills/` is a narrow
  portable skill and command-workflow layer, not evidence for blanket
  `.agents/` parity
- Added the portability-language refinement that portable does not mean
  symmetrical; unsupported states should be explicit rather than silent

## [a Practice instance] 2026-03-21 — Native Skill Surface Expansion

- Completed native skill-wrapper coverage for Cursor, Claude Code, Gemini CLI,
  and GitHub Copilot against the canonical `.agent/skills/` estate
- Normalised skill wrappers to a stricter thin-wrapper contract: frontmatter
  plus a single pointer body, with no wrapper-local headings or workflow logic
- Updated the artefact inventory, Practice bridge, and bootstrap guidance so
  native skill surfaces are modelled explicitly

## [a Practice instance] 2026-03-21 — Gemini Command Surface Integration

- Added Gemini `jc-*.toml` command wrappers for the full canonical command
  estate
- Clarified in the Core and local matrix that commands remain a distinct
  semantic surface repo-wide even when some platforms can converge them into
  skills
- Kept GitHub command wrappers explicitly unsupported rather than implied by
  omission

## [a Practice instance] 2026-03-21 — GitHub Reviewer-Agent Integration

- Added GitHub reviewer adapters matching the installed canonical reviewer
  roster exactly
- Documented GitHub Copilot reviewer wrappers as thin, read-only pointer
  surfaces rather than a second canonical source
- Updated the Practice bootstrap and local bridge to model GitHub reviewer
  adapters alongside Cursor, Claude, and Codex

## [a Practice instance] 2026-03-21 — Practice Surface Contract Tests and Parity Validation

- Added repository contract tests for the matrix, wrapper-family parity,
  explicit unsupported states, and thin wrapper shape
- Extended reviewer-platform parity checks so GitHub reviewer adapters are part
  of the executable contract
- Made surface discoverability itself testable from the Practice bridge, the
  active entry surface, and the research note

## [a Practice instance] 2026-03-21 — Practice Context Cross-Platform Write-Back

- Added an outgoing source pack, discoveries note, portable-versus-native
  surface note, and receiving-repo integration guide for the cross-platform
  tranche
- Kept the portable Core concise by routing source-heavy and contingent
  implementation lessons into `.agent/practice-context/outgoing/`
- Updated the outgoing Practice Context index so future receiving repos can
  find the new support material quickly

## [a Practice instance] 2026-03-18 — Practice Maturation & Ecosystem Write-Back

- Built full sub-agent component architecture: 6 components (subagent-identity, reading-discipline, review-discipline, dry-yagni, reviewer-team, default persona)
- Refactored all 5 reviewer templates to compose from components; removed duplicated universal content
- Created canonical plan structure with lifecycle directories (active/current/future/archive) grouped by domain
- Moved all existing plans to canonical locations with `.plan.md` naming
- Moved python-environment-setup from plans to `.agent/reference/` (not a plan)
- Wrote 4 documents back to the source practice ecosystem: field report, sub-agent component model proposal, practice maturity model, plan lifecycle refinement
- Extracted 2 code patterns: thin-adapter-pattern, component-composition-pattern
- Deep consolidation: verified DRY compliance (15/15 rules with consistent thin adapters), updated cross-references, cleaned stale identity.md stub
- Practice assessed at Level 3 (Self-Correcting) per the maturity model proposed back to the source practice ecosystem

## [a Practice instance] 2026-03-17 — Practice Infrastructure Hardening

- Applied DRY to principles.md: TDD stated once authoritatively, testing section references testing-strategy.md
- Fixed strategy-context-guardrails: moved inline content from `.cursor/rules/` to canonical `.agent/rules/`
- Created `.agents/skills/` cross-platform discovery layer (14 thin wrappers)
- Added `agent-files-are-infrastructure` rule and Cursor/Claude adapters
- Improved practice-bootstrap.md §Metacognition: added failure mode warnings (the "not even wrong" failure, the recursive failure, load-bearing affective break and grounding anchor)
- Added six new Learned Principles to practice-lineage.md (metacognition-as-technology, intent-over-mechanics, recursive-failure-mode, agent-files-are-infrastructure, .agents/-as-discovery-surface)
- Fixed practice.md parenthetical to be ecosystem-agnostic (no longer references "SDK, MCP servers, search system")
- Updated practice-index.md: added Rules section, GO.md prompt, `.agents/` directory
- Updated artefact-inventory.md with `.agents/` layer and corrected counts

## [a Practice instance] 2026-03-17 — Intent Transfer

- Rewrote ALL operational artefacts using the imported source substrate, preserving reasoning depth
- Replaced hollow metacognition directive with the real recursive metacognitive prompt
- Expanded principles.md, testing-strategy.md, invoke-code-reviewers.md, AGENT.md to carry full reasoning, anti-patterns, and escape-hatch closures
- Upgraded all 13 rules from 1-2 line stubs to compressed-but-complete arguments
- Upgraded all 9 commands from checklists to structured workflows
- Rewrote all 5 sub-agent templates to full review systems with delegation triggers, checklists, output formats, boundaries
- Created GO.md prompt with ACTION/REVIEW/GROUNDING cadence
- Key insight: integrating mechanics without intent produces correct-but-inert artefacts; the Practice works through reasoning embedded in every layer

## [a Practice instance] 2026-03-17 — Practice Core Integration

- Integrated the full Practice Core, replacing stub files
- Installed memory pipeline (napkin, distillation skills), universal skills (systematic-debugging, patterns, receiving-code-review), and prompts
- Added missing Cursor agent adapters and completed Claude command adapter coverage
- Upgraded practice-index to full table format
- Appended provenance entries to all three trinity files

## [castr] 2026-03-09

- Integrated portable Practice Core into a mature local repo Practice rather than a blank-slate hydration
- Confirmed `principles.md` as the authoritative doctrine name and aligned the local canonical-first structure around that distinction
- Added the structural learning that paused workstreams are distinct from `future/` backlog in mature repos
- Clarified that the portable agent architecture is installable in stages: the Core should distinguish canonical reviewer/domain-expert structure from a repo's current installation status
- Added provenance entries for Castr to the travelling trinity files

## [oak-open-curriculum-ecosystem] 2026-03-09

- Integrated a round-trip: adopted Codex model, value traceability, six-file package, practice-context adjunct, napkin threshold 800→500
- Added `.codex/` to platform adapter lists throughout `practice.md` and `practice-bootstrap.md`
- Updated artefact map and review system to include Codex reviewer registration model
- Adopted value traceability as plan workflow point 5
- Replaced templates as required infrastructure with optional supporting artefacts
- Lowered napkin distillation threshold from ~800 to ~500 lines
- Removed repo-specific ADR references from portable files (routed via practice-index)
- Updated ADR directory path to generic "Repo's ADR directory" with practice-index reference
- Adopted expanded learned principles: documentation concurrent, value traceability, local norms, fitness everywhere, self-containment with practice-context
- Added Adaptation Levels, Restructuring path, and Validation scripts sections to `practice-lineage.md`
- Adopted `CHANGELOG.md` as the sixth Practice Core file
- Adopted practice-context adjunct pattern references

## [oak-open-curriculum-ecosystem] 2026-02-28

- Ecosystem-agnostic hydration: labelled ecosystem-specific content
- Added cold-start path
- Aligned consolidation with concurrent documentation principle

## [oak-open-curriculum-ecosystem] 2026-02-27

- Adopted Practice Core structure, trinity concept, and bootstrap from round-trip

## [a Practice instance] 2026-02-26

- Origin: initial Practice Core files created for short-lived POC

## [oak-open-curriculum-ecosystem] 2026-02-26

- Origin: initial Practice lineage created for production SDK ecosystem
