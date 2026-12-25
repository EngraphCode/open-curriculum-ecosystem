A stable priority queue is useful to a **scheduler component** that needs equal-priority work returned in a predictable order. That is a plausible proposal, not yet a demonstrated need: the workspace contains no code, consumer or research. Any benefit to people is unknown until an application is chosen.

## Value at each level

| Level | User and use | Possible value | What the provider controls |
|---|---|---|---|
| **Queue** | A scheduler, or another calling component, selects the next item by priority, then insertion order | Callers need not each invent tie-breaking; ordering is repeatable for the same operation sequence | Ordering, operation semantics, complexity, errors |
| **Scheduler** | A system submitting work needs it dispatched under a stated policy | Predictable dispatch among eligible work; easier replay and diagnosis | Eligibility, priority assignment, time, concurrency, retries, dispatch |
| **Application** | Unknown | Depends on what is scheduled and for whom | Unknown; the queue only influences it |

The developer who integrates and maintains the queue is a separate beneficiary. Reuse may save them effort, but only if the contract fits more than one real consumer. They also bear the costs: a dependency, sequence metadata, and a contract that is hard to change later.

## What implementation and evidence could establish

| Level | Implementation could provide | Evidence that would fit | What it would not establish |
|---|---|---|---|
| **Queue** | Priority order with FIFO ties, e.g. a heap keyed by `(priority, sequence)` | Property tests against a simple reference model; tests of ties, updates and removal; benchmarks on representative loads | That any scheduler needs stability, or uses it correctly |
| **Scheduler** | A real scheduler using the queue for dispatch | Integration tests with the real queue and workers; concurrency, retry and restart tests; traces; comparison with the existing or simplest alternative | Fair treatment, met deadlines, or benefit to anyone downstream |
| **Application** | A specific service using that scheduler | First, whether people can use it and get what they came for; then measured outcomes; then a causal comparison | Passing one of these does not prove the next |

A simulated scheduler can check the interface, but it cannot show that a real scheduler works with it.

## Where value can be lost between levels

- **Stable is not fair.** Steady high-priority arrivals can starve low-priority work indefinitely, with the queue behaving perfectly. Preventing this needs a scheduler policy such as aging or quotas.
- **Dequeue order is not completion order.** With several workers, the first item out may finish last.
- **Insertion order is not request order.** Network delay or concurrent producers can change the order before items reach the queue.
- **Retries need a rule.** Reinserting a failed item normally puts it behind its equals. Keeping its original place requires the queue to support that.
- **Priority may be wrong.** The queue faithfully carries out a bad or unjust ranking.

So the queue *realises* an ordering guarantee and *enables* a scheduling policy. It only *may contribute to* an application outcome.

## Contract choices to settle with a consumer

1. Does "stable" mean FIFO by successful insertion? I recommend this as the starting definition.
2. Does a priority change keep the item's original place among equals, or give it a new one?
3. Does a retry count as a new insertion?
4. Under concurrency, what defines insertion order?
5. Must order survive a restart, or hold across several machines?
6. Are cancellation, capacity limits or priority updates needed at all?

**Recommended provisional contract:** a single-process queue that returns the highest-priority item, with ties in insertion order. Callers serialise access. It explicitly promises no fairness, deadlines, durability or completion order. Leave out updates, removal and retry support until a consumer needs them.

## What you can claim now

> *Proposed:* a reusable component that gives schedulers deterministic priority selection with FIFO ties. Its usefulness to a particular scheduler is untested, and no human benefit is claimed.

**Next observation:** take one real candidate scheduler and ask, "What goes wrong if equal-priority items come out in any order?"

- **Something specific breaks:** you have a first need, and that failure becomes the acceptance test.
- **Nothing breaks:** an ordinary priority queue may be enough.
- **The problem is starvation or lateness:** work on scheduler policy, not queue stability.

Also check whether the platform's standard heap plus a sequence counter already meets the need. If it does, a separate component must justify itself through reuse. A second consumer with the same contract would be the first real evidence for that.

You don't need to choose a human-service application to evaluate the queue or scheduler. You would need one before claiming that either helps people.
