---
name: A Self-Set Binding Names Its Exception
polarity: pattern
use_this_when: A seat is about to bind itself ("no further push", "no further round", "I will not touch this again") without the owner having set the limit
category: agent
layer: general
proven_in: "No application of the shape is recorded. Two records of September 2026 state the failure it cures: a self-set no-push binding that named no exception did not hold (2026-09-05), and the same finding in a consolidation audit of 2026-09-06"
proven_date: 2026-09-06
related_pdr: PDR-140
barrier:
  broadly_applicable: true
  proven_by_implementation: false
  prevents_recurring_mistake: "A seat announces a limit on itself, a good reason to cross it arrives, the seat crosses it, and the broken word costs more trust than the binding gained"
  stable: true
---

> **POLARITY: PATTERN.** This entry names a *shape to repeat*, not a failure mode to avoid.
>
> See [`patterns/README.md` § Polarity](README.md#polarity-required-every-pattern) for the polarity discipline.

# A Self-Set Binding Names Its Exception

## Pattern

A binding a seat sets on itself names its own exception at the moment it is made, or it is made
the owner's. "No further push unless a required check fails" holds. "No further push" breaks
the first time a good reason arrives, and a good reason always arrives.

## Why

A limit nobody else set has nobody else to lift it, so the seat that made it is also the seat
that judges the exception, under the pressure the limit was meant to resist. Naming the
exception in advance moves that judgement to a calm moment. Giving the limit to the owner
moves it to someone the pressure does not reach. A broken self-binding costs more trust than
the binding gained, because the reader of the first statement relied on it.

## Standing

A candidate. The two records are a day apart, a seat's event of 2026-09-05 and a consolidation
audit of 2026-09-06, and the audit may report the event; their independence is not
established, so the count is one failure (`n = 1`) and no recorded case of the shape applied
and holding. It is kept as a cure shape, which claims nothing about frequency.

## Relationship

- [PDR-140](../../../practice-core/decision-records/PDR-140-review-response-pricing.md) names
  the exception for one self-set limit, a review-round budget. This pattern is the general
  form: any limit a seat sets on itself.

## Prediction

A self-set limit stated with its exception is not broken in the session that set it;
falsifier: two records of a seat crossing a limit whose exception it had named.
