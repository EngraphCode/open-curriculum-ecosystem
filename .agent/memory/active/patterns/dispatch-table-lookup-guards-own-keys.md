---
name: A Dispatch Table Lookup Guards Own Keys
polarity: pattern
use_this_when: A table of handlers is indexed by a string that comes from outside the program — a command-line topic, a message type, a route segment
category: code
layer: general
proven_in: "agent-tools/src/bin/agent-tools-cli.ts: a topic of `constructor` reached an inherited function through a plain object literal and was invoked as a handler (found in review, 2026-06-25); the lookup now asks `Object.hasOwn`"
proven_date: 2026-06-25
barrier:
  broadly_applicable: true
  proven_by_implementation: true
  prevents_recurring_mistake: "An unknown key that happens to name an inherited property (`constructor`, `toString`, `valueOf`, `hasOwnProperty`) is dispatched to a function that is no handler, and never reaches the unknown-key path"
  stable: true
---

> **POLARITY: PATTERN.** This entry names a *shape to repeat*, not a failure mode to avoid.
>
> See [`patterns/README.md` § Polarity](README.md#polarity-required-every-pattern) for the polarity discipline.

# A Dispatch Table Lookup Guards Own Keys

## Pattern

A dispatch table written as a plain object literal and indexed by an untrusted string resolves
inherited names through the prototype chain: `table['constructor']` is a function, so a
`handler !== undefined` test passes and the input is mis-dispatched.

Do one of these at the lookup:

- guard it with `Object.hasOwn(table, key)`;
- hold the table in a `Map`;
- build the table on a null prototype (`Object.create(null)`).

And test an inherited name as input: `constructor` must reach the unknown-key path.

## Instance

One site in this repository guards its lookup this way, with a comment saying why
(`agent-tools/src/bin/agent-tools-cli.ts`). No lint rule checks other dispatch tables, so the
pattern is applied by the author and looked for in review.

## Prediction

No review finds an inherited name dispatched as a handler in a table written after this
pattern; falsifier: one such finding.
