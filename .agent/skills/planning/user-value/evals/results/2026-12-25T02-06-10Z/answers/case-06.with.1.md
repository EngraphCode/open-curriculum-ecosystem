The queue can be useful in its own right because it gives a scheduler predictable selection. It cannot by itself make scheduling fair or timely, or benefit people. Those are separate claims that need their own evidence.

Everything below is a proposal: the working directory is empty, so I had no design, scheduler or usage data to inspect.

## The three levels

| | Queue | Scheduler | Possible application |
|---|---|---|---|
| **Who uses it** | A scheduling component | A system that submits or runs work | Unknown |
| **Use value** | Take the next item by priority, with equal priorities in insertion order, without reimplementing that logic | Get work dispatched under a stated policy | Unknown until there is a purpose and affected parties |
| **What implementation could provide** | Ordering, tie-breaking, and defined empty and invalid-input behaviour | Priority assignment, eligibility, dispatch, retries, ageing, and overload handling | A complete service or product, including its rules and recovery routes |
| **Evidence that would help** | Contract and property tests, comparison with a simple reference model, and benchmarks if cost matters | Integration tests, dispatch traces, and representative load and failure tests | Observed use, outcomes and burdens, and causal methods if claiming impact |
| **What it could establish** | The queue meets its contract in the tested conditions | The scheduler follows its policy and performs as measured under those workloads | Whether it helps particular people or systems in a particular context |
| **What it would not establish** | That a scheduler needs stability, or uses the queue correctly | That the policy is right, or that anyone benefits | Benefit in other contexts |

## Queue: predictable selection

A candidate contract to test against real consumers:

> Among the items currently queued, removal returns one with the highest priority. If several share that priority, it returns the one inserted earliest.

One possible implementation is a binary heap keyed by `(priority, insertion sequence)`. It has O(log n) insertion and removal, plus the cost of a sequence number per item. The heap alone is not stable; the sequence number provides that.

Stability is valuable only if a consumer relies on tie order, for example for reproducible dispatch or arrival order within a class. If none does, it is an unnecessary commitment.

**Contract questions to settle:**
- **Priority:** Does a higher or lower number win? Which values are invalid?
- **Changes:** Does a reprioritised or retried item keep its original place among ties?
- **Empty queue:** Does removal return a value, raise an error, or block?
- **Concurrency:** Is the caller responsible for synchronisation? If not, what defines insertion order between simultaneous producers?
- **Scope:** Are cancellation, capacity limits or persistence included?

I'd start with insert, remove, peek and size, and leave out the rest until a consumer needs it.

## Scheduler: useful dispatch

A correct queue can still sit inside a scheduler that behaves badly:

- **Starvation:** a steady stream of high-priority work can hold back low-priority work indefinitely. Stability only orders ties.
- **Completion order:** with several workers, items removed in order may finish out of order.
- **Lost guarantees:** separate queues per worker, or retries that reinsert items, can break the ordering the scheduler expected.
- **Wrong priorities:** the queue will faithfully order badly assigned priorities.

Test at the boundary: does the order in which work is actually dispatched match the scheduler's policy, including during retries, cancellation and overload? If waiting time matters, measure it by priority class, since an average can hide starvation.

## Application: open for now

These are illustrations, not identified needs:

- **Build or batch processing:** urgent jobs go first, and runs are easier to reproduce.
- **Device or simulation events:** simultaneous events are handled in a consistent order.
- **Human-service casework:** cases are ordered by urgency. Here, who sets priority, who waits, and how decisions are challenged would matter far more than the queue.

You don't need to invent a user persona or journey to justify the component. If a human-service use is chosen later, research that context then. Queue tests would say nothing about people's experience or equitable access.

## How the levels connect

1. The implementation **realises** the queue contract, which conformance tests can check.
2. The contract **enables** the scheduler's policy, which integration evidence can check.
3. The scheduler **may contribute** to an application outcome. This is only a hypothesis until studied in that application.

Passing one step does not prove the next.

## Recommended next step

Choose one real or intended scheduling component and answer three questions:

1. What decision does it make using the queue?
2. What goes wrong if equal-priority items come out in a different order?
3. What does it do on retry, reprioritisation and an empty queue?

Then compare the candidate with what that component would otherwise use, such as a standard-library heap with a sequence number or one FIFO queue per priority level. If the simpler option serves just as well, a new component has little added value. A **reusability** claim needs more: at least a second, meaningfully different consumer using the same contract without special cases.

Until then, a fair claim is: *"This is a candidate component offering deterministic priority and tie ordering to schedulers that need it. Its fit with a real scheduler and any wider benefit are not yet established."*
