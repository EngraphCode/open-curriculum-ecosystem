# Use value of a stable priority queue

**The queue's direct user is a scheduling component, not a person.** Its plausible value is a dependable rule: take the highest-priority item, and among equals, the one inserted first. Whether that improves scheduling depends on the scheduler, and whether it helps any person is unknown until you choose an application.

The working directory has no files, so this rests on your brief and general engineering reasoning. No need has been demonstrated yet, and the contract terms below are proposals.

## Value at each level

| | Queue | Scheduler | Possible application |
|---|---|---|---|
| **User** | Scheduler code that calls it | The system submitting work or relying on its dispatch | Unknown |
| **Use** | Get the next item without writing its own tie-breaking | Dispatch eligible work under a stated policy | Unknown |
| **Possible value** | Predictable tie order, less duplicated logic | Explainable dispatch, with arrival order kept within a priority | Conditional on what the work is and who waits for it |
| **Provider controls** | Ordering, operations, errors, complexity | Priority assignment, eligibility, retries, capacity | Service rules, access, communication, recourse |
| **Costs and limits** | Ordering metadata, API upkeep, possible contention | Starvation, poor priorities, overload | Delay or harm to those ranked low; bearers unknown |
| **Status** | Technically testable; demand assumed | Proposed; no named scheduler | No claim available |

## What implementation and evidence could establish

### 1. Queue

**Candidate contract:**
- `pop` removes the item with the best priority; equal priorities leave in insertion order.
- Priorities have a consistent ordering and do not change while queued.
- Insertion order means the order in which the queue accepts items. With concurrent callers, this may differ from request or creation order.
- Behaviour on empty, invalid priority and full capacity is defined.

**Implementation:** a binary heap keyed by `(priority, sequence number)` is enough, with O(log n) insert and remove. The sequence number must not wrap or reset while items are queued.

**Evidence:**
- Property tests against a simple sorted-list model can find ordering errors across many operation sequences. Only a proof covers them all.
- Concurrency tests are needed if thread safety is promised.
- Benchmarks show cost only for the workloads and machines tested.

**This does not establish** that any scheduler needs stability, or that dispatch is fair.

### 2. Scheduler

**Implementation:** integrate the queue with a real scheduler, including its eligibility, retry, cancellation and worker rules.

**Evidence:**
- Integration tests and dispatch traces can show whether the intended policy survives real use.
- Comparing against the current approach on the same workload can show changes in waiting time, throughput or code complexity.
- Fault tests can show what happens to work after a crash or retry.

**Correct parts can still fail together here:**

| Queue guarantees | Scheduler might wrongly assume |
|---|---|
| First in, first out among equals | Fairness overall: a steady flow of urgent work can starve the rest |
| Order of insertion | Order of original request: a retry normally joins the back |
| Order of removal | Order of completion: parallel workers can finish in any order |
| Ties are stable | Ties matter: with fine-grained timestamps as priorities, ties may be rare |
| Order while in memory | Order after restart: this needs persistence |

**This does not establish** that the policy is the right one, or that anyone benefits.

### 3. Application

With no application chosen, you can state only a conditional claim: *if* work has meaningful priority classes, *and* arrival order is an appropriate tie-break, *and* the scheduler preserves both, stable ordering may support predictable treatment.

Once there is an application, each claim needs its own evidence:

| Claim | Evidence needed |
|---|---|
| The service works | Observed end-to-end operation |
| People can use it | Observation of real users |
| People got what they came for | Results for individuals, including those who gave up or were excluded |
| An outcome improved | A measured outcome against a baseline |
| The queue caused it | A comparison that addresses other explanations, such as staffing, demand or changed priorities |

For human services, first in, first out may even be the wrong tie-break: need, deadlines or accessibility may matter more. Queue tests cannot settle that.

## Is a new component justified?

Test it against the alternatives first:
- **Existing heap plus a sequence number:** often a few lines, and may be sufficient.
- **One FIFO queue per priority:** simpler when there are few fixed levels.
- **Plain FIFO:** sufficient if priorities are not needed.

A reusable component earns its place if several schedulers need the same contract, or if tie-breaking is repeatedly implemented incorrectly.

## Recommendation

Make only this claim for now:

> For a scheduling component that needs priority order with predictable ties, this queue is intended to return the best-priority item, and the earliest accepted among equals. It does not promise fairness, freedom from starvation, completion order, durability or benefit to people.

**Next step:** find one real scheduler and inspect its dispatch rules and a sample of its workload. Ask whether equal priorities occur, and whether their order affects anything its callers rely on.

- **If yes:** settle the contract against that scheduler, including retries, priority changes, cancellation and concurrency.
- **If no:** stability has no demonstrated value there. Use a simpler queue, or look at another consumer.

Two or more consumers with compatible needs would support the "reusable" claim. Choosing an application would reopen the third level, starting with who waits, who sets priorities and who bears the cost of being ranked low.
