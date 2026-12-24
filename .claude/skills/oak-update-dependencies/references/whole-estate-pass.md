# The whole-estate pass

A reference of the `update-dependencies` skill. Read it when the owner asks
to bring dependencies to latest, to clear the audit or the Dependabot
findings across the estate, or to reopen a dependency-currency lane. A single
bump, a lockfile-only refresh or one urgent advisory patch does not take the
pass: the skill body's mechanism-decision tree and the verification tail
([`verification-tail.md`](verification-tail.md)) are the
whole of that work.

The pass surveys with `pnpm -r outdated` and `pnpm audit`, triages every bump
by measured risk tier, takes one type-affecting major at a time with a
baseline captured first, drives `pnpm audit` to zero through annotated
override floors, but for any residual the owner has accepted, and refreshes the
SHA-pinned GitHub Actions against verified stable tags. For each package inside
the pass, the skill body's mechanism-decision tree chooses how it moves and the
verification tail proves the result. Right: one proof-gated commit per
type-affecting cycle, ending with every audit finding cured or accepted by the
owner. Wrong: every major swept in one commit, or snapshots regenerated to green
without the diff being read.

One advisory, one sweep of the outdated backlog or one forced bump is the
work of the skill's body and one reference: the census, the mechanism-decision
tree, and the verification tail in
[`references/verification-tail.md`](verification-tail.md). A pass over the whole estate is a larger
procedure with its own ground rules: the end of the pass agreed with the
owner before the first cycle, every bump triaged by risk tier and by
sign-off class, one type-affecting major per commit with its baseline
captured before the bump, the holds, the GitHub Actions pins, and the
close.

Bring the dependency estate to latest with the repository's core capability
**provably unchanged** across every bump. Currency is the outcome; zero
behaviour regression is the constraint. The method was proven on the
2026-06-21 dependency-currency lane (graduated in castr, as its PDR-097) and its
2026-08-26 reopening; this reference is the reusable form.

## Ground rules

- **State where the pass ends before the first cycle, and agree it with the
  owner.** Once the triage is done, say which tiers and sign-off classes this
  pass takes and what state ends it: for example, every in-range update
  taken, every audit finding cured or accepted by the owner, and each major
  raised on the pass's ticket. (On the Engraph fork, read "ticket" on every page of the pass as the record that
  [`ticket-management`](../../../../.agent/skills/planning/ticket-management/SKILL-CANONICAL.md#no-tickets-on-the-engraph-fork)
  names.) Work
  found on the way that is not a dependency update, or that lies past that
  end, goes to a ticket or to a question for the owner. It is not started
  inside the pass.
- **One type-affecting or behaviour-affecting major per commit.** Dev-only,
  type-neutral tooling may sweep in one commit; anything on an emission, IR,
  build-output, or product-runtime path gets its own cycle with its own
  proof.
- **Classify by actual call sites, never by reputation.** Before assigning a
  dependency to the low-risk tier, grep its imports and ask: does this touch
  emission, generated output, a data pipeline, or a product runtime? (Worked
  instance: prettier looked like dev tooling but formats emitted code at
  runtime.)
- **Respect the supply-chain cooldown.** `minimumReleaseAge` governs; a
  version held back by the cooldown is recorded and picked up next pass,
  never forced.
- **Read the pinned-version doctrine before bumping pinned surfaces.** Some
  pins are deliberate holds with their own decision records; a currency pass
  honours them (step 2, the holds).
- **Upgrade before working around.** When a framework or tool reports that a
  dependency is stale (a deprecation notice, a peer-range warning, a version
  check in its own output), the first move is the upgrade cycle, not a local
  workaround: a workaround written over a known-stale version is debt the next
  pass unwinds, and it hides the signal that priced the upgrade (2026-08-12).
  When a hold or the cooldown governs, the stale signal is recorded against the
  hold and a workaround, if any, names it; the upgrade cycle is otherwise the
  first move.

## Workflow

Steps 1 to 3 are in [`whole-estate-triage.md`](whole-estate-triage.md), step 4 and
failure handling in [`whole-estate-cycles.md`](whole-estate-cycles.md), and steps 5 to 7 in
[`whole-estate-close.md`](whole-estate-close.md). Read each in full before its first step.
