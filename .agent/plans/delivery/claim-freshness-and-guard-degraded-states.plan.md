---
id: claim-freshness-and-guard-degraded-states
node_type: delivery
name: "Claim freshness pilot and guard degraded-state evolution"
overview: "Perishable platform claims carry dated freshness metadata and a closed pin declaration under a clock-free integrity validator; a separately carried SessionStart landing will enforce expiry and pin drift. A PreToolUse guard that fails or times out blocks the tool call; a guard not yet built allows it with a logged warning."
status: ratified
ratified_by: Jim Cresswell
ratified_date: 2026-08-11
ratified_where: "Owner answered 'Yes — ratify via merge-drive word' on the #745 ratification card, recorded by Director session Plover lifts Troposphere (b10c37)"
serves: agent-platform-citizenship
impact_areas:
  - practice-and-estate
tickets:
  - MCP-476
  - MCP-477
depends_on: []
last_updated: 2026-12-23
---

# Claim freshness pilot and guard degraded-state evolution

## Owner ruling this plan implements

Owner direction, 2026-08-03 (verbatim in ADR-223 and on MCP-476/477):
perishable claims carry a decay model in metadata plus a validator; the
review-value horizon is a convolution of falsification likelihood and
reliance risk, ~100% at 30 days for the fast class; and the failure
posture — **"fail open and noisy for tools, fail hard and fast and
noisy for product code so we can fix it."**

**The guard's posture was ruled again on 2026-12-22.** The owner: "Yes to
onFailure: block". For the PreToolUse guards this replaces the tools arm
above, and for nothing else: a guard that fails or times out blocks the
tool call (ADR-223, guard-failure amendment). Every part of this plan that
concerns the guard states that ruling.

## Goal

(1) Every recorded platform-capability claim in the piloted surface
carries when it was grounded, a closed declaration of whether a
version is pinned or deliberately not tracked (with a reason), and
when it must be re-verified. Landing 1 makes that record structurally
complete and exposes its monitoring inventory, but does **not** yet
prevent invisible expiry: the separately carried landing 2 adds the
SessionStart consumer and enforcement. (2) The
PreToolUse guard's failures — a broken artefact, an unreadable or
malformed policy file, unreadable hook input, a payload no route
recognises, a timeout — block the tool call. Where the guard's own code
refuses, the message says why, and for a broken artefact or an unusable
policy file it names the repair a person runs. A guard that is not built
allows the call with a warning that the person and the agent both see, and
a durable log line, so that a fresh checkout can install and build.

## Mechanism

**Freshness pilot (MCP-476), split into two independently reviewable
landings.** Each `platform_support` row in `.agent/hooks/policy.json`
gains `grounded_at` (that row's own evidence date, never back-stamped),
a required closed `pin` declaration, and `review_by` (`grounded_at` +
30 days; fast-referent × high-reliance ceiling). `pin` is exactly one
of `{ kind: "pinned", version: <bare x.y.z version> }` or
`{ kind: "not-tracked", reason: <non-empty string> }`; legacy
`pinned_to`, nulls, mixed arms, and extra keys are integrity defects.
`not-tracked` is an evidence-bounded declaration, not a pin obligation
and not a permanent exemption from review.

Landing 1 is carried by PR #745:

- `validate-claim-freshness` (agent-tools, wired into
  `repo-validators:check`): deterministic, clock-free. Missing fields,
  malformed dates, `review_by` not after `grounded_at`, or interval
  over the surface's registered ceiling fail hard. Pure rule functions;
  a pure `decideFreshnessOutcome(assessment)` returns
  `{ exitCode, reportLines }`. Integrity defects exit 1 with lines
  naming the field. A valid surface exits 0 and emits a bounded
  inventory: pinned monitoring obligations, declared-not-tracked rows
  with their reasons, and an explicit statement that SessionStart
  enforcement arrives in landing 2. This report-only inventory is the
  owner-directed staging exception to the earlier no-warning design;
  neither this plan nor ADR-223 treats it as prevention or enforcement.
  The ceiling is a
  registry parameter injected into the rules (tests probe with a
  non-default value; no config pinning). Separate from
  `validate-policy-reappraisal` (different remit: decay contract vs
  content doctrine; the registry carries per-surface risk class);
  existing JSON/object helpers are reused while the strict calendar-date
  and interval rules remain local to this validator.
- README guidance, ADR-223, and this plan are trued in the same landing,
  so the schema and its current enforcement boundary have live
  consumers and no misleading completeness claim.

Landing 2 is a concrete successor PR under MCP-476, carried on
`<owner>/mcp-476-claim-freshness-session-instrument`:

- **Session-open drift instrument** `check-claim-freshness` (clock and
  environment arm): expired `review_by` and pin-drift among `pinned`
  rows
  inject repeating session-open context and surface via a pure
  health-probe extension. Delivered through a **generic parameterised
  SessionStart shim** — `.claude/hooks/session-drift-alert.mjs
  <checker-dist-path> <label>` — registered twice in
  `.claude/settings.json` `hooks.SessionStart` (migrating the existing
  `plan-gate-drift-alert.mjs` registration to it, timeout 15, and
  adding the claim-freshness registration, timeout 15): the
  consolidate-at-second-consumer cure. Registrations use the
  execution-mode-independent form the PreToolUse guard already uses —
  `node "${CLAUDE_PROJECT_DIR:-.}/.claude/hooks/session-drift-alert.mjs"
  <checker> <label>`. Round 3 found the then-current
  `plan-gate-drift-alert.mjs` registration bare-path and non-executable.
  **Dated correction (2026-08-11):** commit
  `SHA:e9ac696362120153757f3046b776e91829570e52`
  restored mode `100755` on 2026-08-06, so the hook no longer exits 126
  and Landing 2 does not revive an inert registration. The generic
  `node ...` migration remains required for execution-mode independence
  and second-consumer consolidation. The checker
  treats an unreadable or malformed policy file as its own alert
  condition ("the freshness surface itself cannot be read"), never a
  silent failure — the tamper case must not silence the instrument
  named as its compensating control. At landing no row is expired, so
  the first observable conditions are expiry and drift among pinned
  rows; declared-not-tracked rows remain named inventory with their
  reasons and are not passed to the version collector.
- **Pin-drift collector spec** (security-reviewed shape): no shell; an
  explicit allow-list of binary names resolved against a fixed list of
  absolute candidate directories (no PATH search; skipped when
  resolution lands inside the repo or a world-writable directory);
  scrubbed spawn env; `stdio: ['ignore','pipe','ignore']`; short
  timeout with `SIGKILL` and a hard byte cap on captured stdout (cap
  hit ⇒ child killed, no pin reported); version extracted by a strict
  `\d+\.\d+\.\d+` match; only the extracted version plus fixed prose is
  ever injected — never raw child output. Unit proofs feed
  adversarial-stdout, unbounded-stream, and never-exits fixtures and
  assert nothing beyond the matched version is injected.

Landing 2 also extends the health probe and records its first live
SessionStart observation. It also adds a mirror-census proof over the
known residual version-stamped surfaces (`.codex/README.md`,
`agent-tools/docs/agent-identity.md`, the cross-platform surface matrix,
and `policy.json` row notes): dated historical observations may remain,
but any prose claiming a current pin must either match the canonical
`platform_support.*.pin` value or point to it. Until Landing 2 lands,
expiry and pin drift are not enforced and the landing-1 inventory is
informational only.

**Slice 2 — guard failure (MCP-477).** Child-process + dist
architecture retained (D11). The slice is:

- **Registration**: `onFailure: "block"` on the Bash, Edit and Write
  PreToolUse hooks in `.claude/settings.json`, held there by
  `validate-pretooluse-guard-routing`.
- **Shim** (`run-pretooluse-guard.mjs`): a built guard that crashes, is
  killed or cannot start exits 2, with a message naming the guard, how it
  failed, the checkout, and the repair a person runs in an ordinary
  terminal. A guard that is not built stays an exit-0 allow with a
  durable log line and a warning in one JSON object on stdout:
  `systemMessage` for the person, `additionalContext` for the agent, and no
  `permissionDecision`.
- **Dispatcher**: a policy file that cannot be read, parsed or validated
  exits 2, with a message naming the file, the cause and the repair. Hook
  input that is not valid JSON exits 2 with a fixed line, because the
  parser's own message quotes the input (D14). Every other failure exits 2
  with its own error.

The rest of the slice as ratified served the permission ask, and is
needless now that every failure blocks: the tagged error types and the
actionless-payload predicate (they chose which failures asked), the
renderer's ask line with its fixed reasons, the tamper wording among them
(they told a person what an approval would let through), the piped child
stdout with its content predicate and flush discipline (they kept the ask to one line), and
the degraded-log seam (it recorded an ask that a host might not show). The
rule that no caller payload enters a reason stands (D14).

## Decision record (decision-complete)

- **D1 — posture mapping.** A PreToolUse guard that fails blocks, by the
  owner's ruling of 2026-12-22; record/product defects at edit time →
  hard, fast and noisy, by his ruling of 2026-08-03.
- **D2 — explicit dates; registry-held classification; no decay
  engine.**
- **D3 — expiry is a session-open concern, never a gate concern.**
  Gate validator clock-free; expiry/pin-drift at session open + health
  probe. Landing 1's bounded inventory is a dated, owner-directed
  staging exception: it names the missing landing-2 enforcement and
  must not be described as a prevention mechanism. The originally
  proposed free-standing expiry warning remains rejected.
- **D4 — verdicts never degrade.** Deny, multi-route ambiguity,
  matched-route extraction failures, and tool-shaped zero-route
  refusals all stay hard.
- **D5 — a failed guard blocks.** Owner ruling 2026-12-22, replacing the
  tools arm of 2026-08-03 for the PreToolUse guards.
- **D6 — one exception, the unbuilt guard.** Policy load failure,
  unreadable stdin, an unrecognised payload, a missing guard path, a spawn
  error, a crash and a timeout all block. A guard that is not built allows
  the call, loudly and logged, because blocking would refuse the install
  and build that cure it.
- **D7 — vendor hook contract (read 2026-12-22).** Exit 2 blocks. A
  command hook that cannot start, exits with a code other than 0 or 2,
  times out or prints invalid output has failed, and the call proceeds
  unless its registration sets `onFailure: "block"` (Claude Code 2.1.295
  or later; [hooks reference](https://code.claude.com/docs/en/hooks)).
- **D8 — timeout: 5 seconds, blocking.** Measured 2026-12-22: the slowest
  run took 0.77 s, with 64 guards at once on one machine, which leaves
  about 6.5 times margin there. The probes of `ask` are needless: nothing asks.
- **D9 — Copilot CLI.** The dispatcher and the shim refuse with exit 2
  there as on Claude Code. `onFailure` is Claude Code's key, so this plan
  makes no claim about a timeout on Copilot, nor about what Copilot does with
  the unbuilt guard's JSON: GitHub's
  [hooks reference](https://docs.github.com/en/copilot/reference/hooks-reference)
  (read 2026-12-23) names neither of its fields for `preToolUse`. The first Copilot session
  after landing records observed handling in the surface matrix.
- **D10 — PDR-133 §8 alignment** (pins, honest holes, drift
  short-circuit; ADR-223 cites it).
- **D11 — source-direct execution: considered and falsified**
  (adversarial round 1, 2026-08-03: `zod` + `@oaknational/result`
  dist-only exports; `esm-import-extensions` gate; ungated `.ts` entry;
  PATH-Node silent-open). Revisit only as a separately-priced
  dependency-free-graph design.
- **D12 — honest grounding dates**; minting-already-expired passes the
  clock-free gate and fires the session instrument next open (stated
  residual).
- **D13 — prose mirrors: pointer dedup now; registry follow-up owns
  mirror validation.**
- **D14 — no bypass surfaces; no-caller-payload invariant on every
  degraded reason.**
- **D15 — one generic SessionStart drift shim, parameterised**, two
  registrations in landing 2 (consolidate-at-second-consumer applied
  at the second consumer, migrating the first).
- **D16 — needless since 2026-12-22.** It kept an ask to a single
  decision line; a failed guard now writes no decision line.
- **D17 — the repair is fixed text, addressed to a person**, because a
  failed guard also refuses the agent's own commands. The cause beside it
  is the guard's own error.

## First-principles check (plan-body-first-principles-check)

1. **Shape** — pure rule/outcome/decision functions over literal
   fixtures (no `.agent/**` reads in tests); dispatcher integration
   tests reach each failure through injected seams; spawn
   proofs at smoke tier; no wall-clock ceilings in gated tests (the
   cold-start timing is a one-off measured record); discriminating
   fixtures named (malformed dates `'2026-02-30'`, `'2026-8-3'`,
   `'2026-13-01'`; two-key/two-pin
   notice fixtures; adversarial collector stdout).
2. **Landing path** — validator in `repo-validators:check`; smokes in
   `agent-tools/smoke-tests/` wired via `test:e2e`
   (`codex-session-alert-bootstrap.smoke.ts` shape for the SessionStart
   shim: build, spawn against a `mkdtemp` fixture root); shim stays
   `.mjs` thin IO with decision logic in tested TS.
3. **Vendor literal / locus** — D7 values dated, the timeout clause
   probed live (criterion 9); PDR-133 §8 / ADR-167 / the pinned Copilot
   tests read first-hand; artefact/command constants unchanged.
4. **Optionality** — one probe, its outcome recorded (criterion 9); follow-ups are
   named pointers; no bare deferrals.
5. **Record consumer** — in landing 1, freshness metadata is read by
   the gate validator and row editors; the gate changes the decision
   from accept to repair on malformed or incomplete records and emits
   a report-only monitoring inventory on valid records. Landing 2 adds
   the SessionStart and health-probe consumers that change the
   rely-or-reverify decision for expiry and pin drift.
6. **Rules tier** — screened: `no-warning-toleration` (the bounded
   report-only landing-1 inventory is a dated owner-directed staging
   exception and explicitly names its absent enforcement consumer);
   `never-disable-checks`; `replace-dont-bridge`;
   `no-escape-hatches-in-enforcement`; `validators-must-recompute`;
   `test-immediate-fails`; `hook-policy-substring-discipline` (fire/no-
   fire probe, criterion 9); **`consolidate-at-second-consumer`** (D15).

## Acceptance criteria (each with a proof)

1. Freshness rules — **repo-safe**: unit tests over literal fixtures
   incl. the named malformed-date set and an injected non-default
   ceiling: missing field / malformed date / `review_by` ≤
   `grounded_at` / interval > ceiling ⇒ integrity findings. `pin` is a
   strict closed union: missing/scalar/null/unknown kind/empty or
  whitespace or prefixed version/wrong-arm extra/legacy `pinned_to` ⇒ integrity;
   pinned ⇒ monitoring obligation; not-tracked ⇒ named non-obligation
   with its required reason.
2. Exit posture — **repo-safe**: `decideFreshnessOutcome` unit tests:
   integrity ⇒ `{ exitCode: 1, reportLines: [names the field] }`;
   valid inventory ⇒ exit 0 with pinned obligations,
   declared-not-tracked count/names/reasons, and the landing-2
   enforcement boundary.
3. Estate state — **repo-safe**: wired `validate-claim-freshness` run
   green inside `repo-validators:check`.
4. Session instrument — **landing-2 repo-safe proof**: unit tests
   (injected clock, injected binary inventory) for expiry selection,
   pin-drift, and the adversarial-stdout collector proof; **plus** a
   smoke spawning the registered generic shim with `CLAUDE_PROJECT_DIR`
   at a `mkdtemp` fixture root asserting SessionStart
   `additionalContext` (fixture expired row) and `{}` (none); **plus**
   an owner-visible line on the MCP-476 PR recording the first live
   session-open observation.
5. Health-probe freshness surface — **landing-2 repo-safe proof**: unit
   tests on the pure `...FromInputs` extension with a fixed fixture
   clock; plus a mirror-census fixture proving that dated historical
   version evidence is accepted while a mismatched unqualified current
   pin fails with the residual surface named.
6. Dispatcher failures — **repo-safe**: integration tests via injected
   seams: snapshot load failure and a malformed section ⇒ exit 2, naming
   the policy file, the cause and the repair; stdin that is not valid JSON
   ⇒ exit 2 with a fixed line that repeats none of it; unrecognised
   payloads (both pinned Copilot envelopes among them), multi-route and malformed `apply_patch` ⇒ exit 2; deny unchanged.
7. Shim decisions — **repo-safe**: unit tests: missing artefact ⇒ allow,
   with the warning for the person and for the agent and no permission
   decision; signal, exit 1 and any exit outside {0,2} ⇒ block with a message
   naming the guard, the cause, the checkout and the repair; exit 0/2 ⇒
   pass-through.
8. Cold-start and crash smokes — **repo-safe** (smoke tier, `test:e2e`):
   the built artefact answers a benign payload with one allow; a
   throwaway copy of the shim exits 2 and names the repair for a crashing
   guard, a command that names no guard, and absent decision logic; with the
   guard not built it exits 0 with the warning on stdout, and exits 0 when
   nobody reads its output.
   `validate-pretooluse-guard-routing` fails when a dispatcher's
   registration lacks `onFailure: "block"`.
9. Live-harness probe — **owner-visible, recorded on the pull request**: a
   hook that outruns its timeout blocks the call with
   `onFailure: "block"`, and does not without it; and fire / no-fire in a
   fresh session once the registration has landed.
10. Gates green on both PRs — **repo-safe**: CI.
11. Owner ratification — **owner-held**: the frontmatter gate.

## Todos

- **Freshness landing 1 (MCP-476, PR #745)** — schema rules +
  `decideFreshnessOutcome` red-first, validator script + root wiring,
  the five rows' honest metadata, report-only inventory, README
  contract/guidance, ADR-223, and this trued plan node. Mergeable
  independently with zero claim that expiry is enforced.
- **Freshness landing 2 (MCP-476 successor PR,
  `<owner>/mcp-476-claim-freshness-session-instrument`)** — generic
  SessionStart shim + both registrations + `check-claim-freshness`
  instrument + pinned-version collector + health-probe extension +
  residual-mirror census + tests + smoke. This is the sole expiry/pin-drift enforcement
  consumer and must land before the goal may claim invisible decay is
  prevented.
- **Guard slice (MCP-477, one PR, round budget ≤2)** — the registration
  and its validator check, the shim and dispatcher messages with their tests and smoke, and
  the records that state the guard's failure posture.
- **Probe evidence relocation (routed 2026-10-01; a Director's ruling,
  event 9a2943d9)** — `worktree-residency.md`'s Claude Code
  version-and-date probe evidence (2.1.206 to 2.1.263) moves into a dated
  reference record under this node's freshness metadata, leaving the rule
  naming behaviours, not versions.

## Out of scope

- Source-direct guard execution (D11).
- Estate-wide perishable-claim registry; scheduled ticket-minting
  sweeps; prose mirror-agreement validation (D13 residual).
- Codex PreToolUse enforcement vertical.
- Product-code posture changes (doctrine already; recorded in ADR-223).

## Verification record (dated)

- 2026-08-03 — Node/TS probes (mooted by D11); Claude Code v2.1.220
  docs contract (D7; timeout clause contested by the installed
  harness's "output discarded" string — probe pending).
- 2026-08-03 — Adversarial round 1 (six opus reviewers): falsified
  source-direct; surfaced availability taxonomy, ADR-167 regression,
  PDR-133 §8, vigilance-shaped expiry, test-doctrine violations.
- 2026-08-03 — Adversarial round 2 (three opus reviewers): confirmed
  the frame; hardened mechanism — piped-stdout single-line invariant,
  tagged-error classification with fail-closed default, zero-route
  split preserving pinned Copilot refusals, fixed redacted reasons,
  collector security spec, generic SessionStart shim, Slice-1 proof
  and sequencing corrections, timeout contradiction. This revision is
  the adjudicated fold-in.
- 2026-08-03 — Adversarial round 3 (two opus reviewers): spec-precision
  fold — zero-route default inverted to fail-closed with a closed
  actionless allow-list; both PolicyUnavailableError tagging sites
  named; D16 content predicate replacing byte count plus flush
  discipline; dispatcher log seam; SessionStart registration made
  execution-mode-independent (also reviving the inert landed
  gate-drift alert, exit-126 defect found first-hand); collector byte
  cap/env scrub/fixed candidate dirs; stdin parse-text as second
  hostile carrier; smoke fixtures moved off the live tree. Loop
  convergence: round 1 broke the frame, round 2 the mechanisms, round
  3 only predicates and fixtures — plan-level loop closed; residual
  review continues per-slice in PR rounds.
- 2026-08-11 — Owner ratified the plan via the #745 merge-drive card
  ("Yes — ratify via merge-drive word", recorded by Director session
  Plover lifts Troposphere, b10c37). Pre-merge review found that the
  branch contained only the first implementation landing while the
  plan claimed its SessionStart consumer. The owner-directed
  reconciliation split MCP-476 explicitly: PR #745 carries the strict
  pin union, clock-free integrity gate, and report-only inventory;
  `<owner>/mcp-476-claim-freshness-session-instrument` carries the
  sole expiry/pin-drift consumer and enforcement. No freshness-
  prevention claim is valid before that successor lands.
- 2026-12-22 — The owner ruled on the guard's failure posture, after its
  conflict with ADR-223 and this plan was put to him: "Yes to onFailure:
  block". The permission-ask design in the Goal, Slice 2, D1, D5 to D9,
  D16, D17 and criteria 6 to 9 was replaced in place. Ratified items that
  went, beside the parts Slice 2 lists as needless: the order "opens after
  both MCP-476 freshness landings merge", because the ruling applies now
  and the reduced slice uses nothing from those landings; the probes of
  `ask` in headless, bypass and subagent sessions, because nothing asks;
  and the ADR-167 note, because the shim's one exit-0 log line is the one
  that ADR already records. Kept: D14, the fire / no-fire probe, the first
  Copilot session's observation, the README, matrix, research-note and
  Copilot-plan changes, and the re-grounding of the `claude_code` row.
  Live probe on Claude Code 2.1.355, a hook sleeping past a 2-second timeout: with
  `onFailure: "block"` the call was refused, `timed out; blocking because
  onFailure is "block"`; without it the command ran.
- 2026-12-23 — Criterion 9, fire / no-fire: in a fresh session on a checkout
  pulled and built after pull request 529, eleven discarding `git checkout`
  and `git switch` forms and barred edits were refused, and nine ordinary git
  commands and edits were allowed, run between 16:37:47 and 16:38:28 UTC.
- 2026-12-23 — Channel trial, Claude Code 2.1.357, for a `PreToolUse` hook at
  exit 0: `systemMessage` reaches the person,
  `hookSpecificOutput.additionalContext` reaches the model, in subagents too,
  stderr and plain stdout reach neither, and none of them changes the
  permission decision.
