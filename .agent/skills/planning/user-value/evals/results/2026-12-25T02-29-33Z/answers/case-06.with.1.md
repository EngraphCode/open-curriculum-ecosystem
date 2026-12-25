# Use value of a reusable stable priority queue

The queue's direct user is a **scheduling component**, not a person. Its proposed use is to return the highest-priority item and, among equal priorities, the one inserted first, so the scheduler needn't build its own tie-breaking.

That is a design hypothesis. The working directory has no files, and you named no consuming scheduler, so I have no evidence yet that anyone needs this. Human benefit is unknown and should stay so until there is an application.

## Value at each level

| | Queue | Scheduler | Possible application |
|---|---|---|---|
| **User** | Scheduler code and its maintainers | The system submitting work, and its operators | Unknown |
| **Possible use** | Predictable selection without custom tie-breaking | Repeatable, explainable dispatch order | Depends on the setting; perhaps timelier or more consistent handling |
| **Provider controls** | Ordering, errors, complexity, documented limits | Eligibility, priority assignment, retries, dispatch | Policy, service process, communication, recourse |
| **Implementation can establish** | The ordering contract holds | The scheduler uses that contract correctly in its policy | A working service that includes the scheduler |
| **Evidence needed** | Model-based and property tests, benchmarks | Integration, concurrency and failure tests, realistic workloads | Real use, measured outcomes, and a comparison to support causal claims |
| **Still not shown** | That any scheduler needs it | That the order is fair, or useful to anyone | Benefit beyond the people and conditions studied |

Evidence does not carry upward: a correct queue can sit inside a poor scheduler, and a correct scheduler can enforce a harmful policy.

## Queue level: a contract to test

I suggest this as a starting candidate:

- **Order:** `pop` removes the highest-priority item; ties leave in order of successful insertion.
- **Priority:** it is fixed while queued, and priorities must have a consistent total order.
- **Reinsertion:** this counts as a new insertion, so the item goes behind its equals.
- **Empty queue:** the result is explicit and distinguishable from a stored value.
- **Concurrency:** either the caller synchronises, or the queue defines insertion order by when each insertion takes effect.
- **Exclusions:** no promise of fairness, deadlines, persistence or completion order.

A heap keyed by `(priority, sequence number)` could implement this, with `O(log n)` insertion and removal. Sequence numbers must not wrap or be reused while that could affect ordering.

**Useful evidence:** compare random operation sequences with a simple sorted-list model, covering heavy ties, interleaved operations and reinsertion. Benchmark against the scheduler's likely alternatives. Tests support the contract for the cases exercised; a proof could establish it more generally, under stated assumptions.

**Reuse is a separate claim.** It needs at least two real consumers that can use the same contract without workarounds.

## Scheduler level: where the parts may not fit

Stability helps only if equal priorities occur and their order matters. Even then, these gaps can defeat it:

- **Arrival order:** producers may insert in a different order from the one in which requests arrived.
- **Completion order:** with several workers, items dispatched in order may finish out of order.
- **Starvation:** a steady flow of high-priority work can block lower-priority work forever. Stability does not prevent this.
- **Retries:** reinsertion loses the item's original place, which may or may not be the intended policy.
- **Changing priorities:** ageing or deadlines may need an update operation that the candidate contract lacks.
- **Restarts:** order is lost unless something persists and restores it.

**Useful evidence:** replay representative workloads through the real scheduler. Check dispatch order, waiting time by priority, starvation, retries and restart behaviour. Compare with an unstable queue to see whether stability changes anything that matters.

## Application level: possibilities only

Build jobs, message processing or support requests are illustrative settings, not identified needs. In each, someone would have to establish that:

1. A real user has a problem caused partly by ordering.
2. Insertion order is an appropriate tie-breaker for them.
3. The service works and people can use it.
4. Users get what they came for, and outcomes improve.
5. The scheduling change contributed, rather than added capacity, lower demand or a policy change.

If people are being ranked, costs matter too: those given low priority may wait indefinitely, and first-come order can favour those with easier access. A stable queue makes a policy consistent, not just.

## What you can claim

- **Now:** "We propose a component that could give schedulers deterministic tie-breaking."
- **After queue tests:** "It met its ordering contract in the tested conditions."
- **After integration:** "Scheduler X dispatches according to policy Y under these workloads."
- **Only after application evidence:** "These users benefited in this setting."

## Recommendation

Keep the contract provisional and **find one real scheduler before investing in reuse**. Ask its owner:

> When two eligible items have equal priority, what goes wrong if their order changes?

- **If nothing goes wrong,** stability has no demonstrated value there; use an ordinary priority queue.
- **If something does,** use that failure as the first acceptance test, and settle retries, priority changes and concurrency against it.
- **If there are only a few fixed priority levels,** compare one FIFO queue per level, which may be simpler.
- **If a standard library queue plus a sequence number is enough,** a small documented wrapper or recipe may be better than a new component.

A second scheduler with compatible needs would then justify the reusable version. An application needs choosing only if you want to make claims about human benefit.
