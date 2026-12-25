# Use value of a stable priority queue

**The queue's direct user is a scheduler component, not a person.** Its proposed value is a dependable order: the highest-priority item first, with ties broken by insertion order. That could make a scheduler more predictable and easier to test. Whether it benefits any person is unknown until an application is chosen, and a correct queue cannot settle that.

The repository is empty, so this is reasoning from your description. No need has been evidenced yet, only proposed.

## The three levels

| | Queue | Scheduler | Application |
|---|---|---|---|
| **User** | The scheduler code calling it | The system submitting work, and whoever operates it | Unknown |
| **Use** | Get the next item in a defined order | Dispatch eligible work under a stated policy | Unknown |
| **Possible value** | No reimplemented tie-breaking; reproducible order | Predictable, explainable dispatch; repeatable tests | Perhaps consistent treatment or less waiting |
| **You control** | Ordering, errors, complexity | Policy, clocks, retries, workers | Depends on the service; the queue only influences it |
| **Costs and limits** | Per-item sequence data, API upkeep | Low-priority work may starve | Whoever is ranked low bears the delay |

## Queue level

**Provisional contract:** among the items present, `pop` returns one with the best priority; among equals, the one inserted earliest.

Example: insert A(2), B(1), C(2), D(1), where 1 is most urgent. The pops are B, D, A, C.

These choices are still open, and each changes what "stable" means:

- **Priority change:** does the item keep its original place among equals or go to the back?
- **Reinsertion:** does a retried item count as new?
- **Concurrency:** what defines "earlier" when two producers insert at once? Without concurrent support, the caller must serialise access.
- **Persistence:** does order survive a restart?
- **Edges:** what happens with an empty pop, incomparable priorities, cancellation or a full queue?

**Implementation could establish** that the contract is achievable. A binary heap keyed by `(priority, sequence number)` gives O(log n) insertion and removal, provided sequence numbers do not repeat or wrap among live items.

**Evidence could establish:**
- **Ordering:** property tests against a simple sorted-list model support it for the operations tested; a proof could cover the modelled algorithm.
- **Cost:** benchmarks show it for the tested sizes and workloads.
- **Reusability:** this needs at least two different schedulers using the queue without special cases. A generic type signature is not enough.

**It could not establish** that any scheduler needs stability.

## Scheduler level

The scheduler relies on the queue's order, but adds its own behaviour. **Correct parts can still fail together:**

- FIFO dispatch does not mean FIFO completion: with several workers, a later short job can finish first.
- Stability does not prevent starvation: a steady flow of urgent work can block lower priorities indefinitely. Ageing or quotas are scheduler policy.
- If a retry gets a new sequence number, the job loses its place, even though the queue is correct.
- If items are inserted when they become eligible, ties follow eligibility order, not submission order.
- With one queue per worker, there is no global order.

**Implementation could establish** that a named scheduler can use the queue and meet its obligations, such as serialising calls and defining retry behaviour.

**Evidence could establish:**
- **Policy conformance:** integration tests and dispatch traces, including retries, cancellation and concurrency.
- **Operational effect:** a comparison with the current or simplest alternative on the same representative workload, covering wait by priority, longest wait, throughput and overhead.
- **Developer benefit:** less tie-breaking code or fewer ordering defects in real integrations.

A simulated scheduler shows that the interface fits the simulation, not that it suits a real one.

## Application level

These are illustrations, not proposed applications:

- **Build jobs:** equal-priority jobs start in a predictable order.
- **Message processing:** urgent messages go first, and the rest keep their arrival order.
- **Support or appointment requests:** ties follow arrival, but someone must justify the priorities, and arrival order may itself favour people with easier access.

The last case shows why "stable" must not be read as "fair". The queue applies the priorities it receives and cannot tell whether they are right.

**Implementation could establish** only that a particular service works with this ordering. **Evidence would need** a chosen application, its actual users and a baseline. These claims then need separate support:

1. **The service works:** end-to-end operation.
2. **People can use it:** observation of real users.
3. **They got what they came for:** completed goals, including those who gave up or could not get in.
4. **An outcome changed:** a measure such as waiting time, including who waited longer.
5. **The queue caused it:** a comparison that addresses other explanations, such as staffing, demand or changed priority rules.

## What you can claim

| Claim | Status |
|---|---|
| A stable queue can be built | Well-established technique; your version is not built |
| It gives your schedulers a useful guarantee | Plausible, unverified |
| A shared component beats a local solution | Open |
| It benefits people | Unknown, with no basis for a claim |

The strongest challenge is the third row: **a standard heap plus a counter may be enough.** A reusable component earns its place only if it handles the harder semantics consistently, such as priority updates, cancellation and retries, or if several schedulers would otherwise duplicate them.

## Recommendation

Describe it for now as:

> A proposed component that gives schedulers a deterministic order: by priority, then by insertion. It does not promise fairness, freedom from starvation, completion order or human benefit.

Before settling the contract, **name one real scheduler and find a case where the order of equal-priority items changes a result it cares about.** Use its retry and priority-change rules to settle those semantics, then check them against a second, different scheduler before calling the queue reusable.

If no such case exists, drop stability as a requirement or use the simple heap. If one does, the component has a system-level reason to exist, and the application level can stay explicitly unknown.
