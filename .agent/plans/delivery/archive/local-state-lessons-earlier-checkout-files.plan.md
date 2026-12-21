---
id: local-state-lessons-earlier-checkout-files
node_type: delivery
name: "Local-state lessons: the earlier checkout's files"
overview: "Read the earlier checkout's small bodies first-hand and its handoff records by the fleet, and extract their lessons into the lessons data file."
status: archived
ratified_by: null
ratified_date: null
ratified_where: null
serves: outcome-informed-practice-learning
impact_areas:
  - practice-and-estate
tickets: []
depends_on:
  - plan: local-state-lessons-sample
    kind: blocking
  - plan: local-state-lessons-earlier-pass-residue
    kind: blocking
  - plan: local-state-lessons-tooling
    kind: blocking
last_updated: 2026-12-21
---

# Local-state lessons: the earlier checkout's files

Disposition: archived, not to be run as written. A seeded sample of 40 of the 319 files found 4
lessons, all partly homed and all in napkin-style blocks and analysis files (design §5); no fleet
is run, and one aimed read of that stratum writes its lessons to the data file on pull request
#471 (design §6).

Rows N3 of §3 and the fleet of §7 of the design,
[`local-state-lesson-extraction-design-2026-12-21.md`](../../../reports/agentic-engineering/local-state-lesson-extraction-design-2026-12-21.md). Not among the three steps the owner approved on 2026-12-21: he decides it once those report their measured costs (design §7, Order).

## Goal

Every state file, agent-written reference file, prose file of the worktrees and `tmp/`, and
handoff record has a judgement, and every lesson among them is in the lessons data file.

## User groups and value

- The integration process: the lessons of files no pass read whole.

## Mechanism

1. The small bodies (state files, archived handoffs, conversations and sidebars, the
   agent-written `reference-local/` files, worktree and `tmp/` prose) read whole first-hand by the
   `graduate` method. The assess step tells three kinds apart (design §5, the bar): an applicable lesson (something learned that changes how work is done, statable without the particulars of this repository's situation at a moment), repository state (what was the case at a time) and repository configuration (a setting, a value, a path, a credential's location). State and configuration are not lessons and are not extracted; unlanded work still goes to the unlanded-work node.
2. The handoff records by the fleet of design §7, each record a unit and a record over 50 KB cut
   on heading boundaries, started by the Coordinator after its pilot and the fleet design review,
   with two readers, recall measure,
   strong-tier judgement of every flag and residue rule; the writer is this node's Implementer.
3. Drop reasons checked against each dropped folder's contents.

## Acceptance criteria (each with a proof — required)

1. The coverage script finds every inventoried file with a verdict or a drop reason, and every
   handoff unit with two reader rows and, where flagged, a strong-tier judgement. Proof:
   `repo-safe`, the coverage table and the script's pass line in the pull request's description (design §7, records of the runs).
2. The handoff stratum's recall is nine in ten or better and its agreement share at or above the
   pilot's mark, or its strong-tier re-read is done. Proof: `repo-safe`, the figures in the pull request's description.
3. The data file passes the lessons validator's command in `repo-validators:check`, `pnpm check` is green, the privacy second reader's verdict is on the pull
   request, and it is merged. Proof: `repo-safe`, CI and the merge commit.

## Todos (optional; proofs on todos optional)

- One pull request for the small bodies (2.2M tokens, tripwire 4.4M) and one for the handoff
  records (its fleet share of design §7, reset from the pilot).

## Out of scope

- Organisation-internal and partner reference material, cloned repositories, logs, secrets.
