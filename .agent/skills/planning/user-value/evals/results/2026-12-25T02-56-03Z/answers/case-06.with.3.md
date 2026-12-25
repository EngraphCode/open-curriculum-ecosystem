# Use value of a stable priority queue

**The queue's direct user is a scheduler component, not a person.** What it can offer is a dependable ordering guarantee: highest priority first, with equal priorities leaving in the order they were accepted. Whether that is useful depends on a scheduler that relies on it. Any benefit to people is unknown until you choose an application.

The workspace is empty, so this rests on your description and general engineering knowledge. No scheduler has yet been shown to need the queue.

## The three levels

| | Queue | Scheduler | Application |
|---|---|---|---|
| **User** | Calling code in a scheduling component | The system that submits work, and its operators | Unknown |
| **Possible use** | Get the next item without writing tie-breaking logic | Dispatch predictably, replay decisions, explain why A ran before B | Only hypotheses, such as build jobs, message handling or service requests |
| **Provider controls** | Ordering, errors, complexity, documentation | Priority assignment, admission, retries, ageing, workers | Policy, staffing, communication, appeals |
| **Main costs** | Sequence metadata, API constraints, maintenance | Integration, and possible starvation of low priorities | Whoever is ranked low bears the delay |
| **Status** | Proposed capability | Assumed need | No claim available |

## What each level could establish

### 1. Queue
**An implementation could provide:** a heap ordered by `(priority, sequence)`, or a FIFO bucket per priority if there are few levels.

| Evidence | Establishes | Does not establish |
|---|---|---|
| Property tests against a simple sorted-list model | Ordering held for the operation sequences tested | Correctness for all sequences, or that anyone needs stability |
| Proof of the algorithm | The ordering holds under the stated assumptions | That the code matches the proof |
| Concurrency tests, if concurrent use is promised | No violation found in the interleavings exercised | Absence of races |
| Benchmarks on a representative load | Cost under those conditions | Scheduler throughput |

### 2. Scheduler
**An implementation could provide:** a real scheduler using the queue, with its own rules for priorities, retries and starvation.

| Evidence | Establishes | Does not establish |
|---|---|---|
| Integration tests with the real scheduler | The two contracts fit in the cases tested | Behaviour under production load |
| Replay of recorded workloads, with and without stable ties | Whether stability changes dispatch decisions | That the changes are better |
| Wait times by priority, including the longest | Whether low-priority work is delayed or starved | That the priorities are right |
| Code and defects before and after adoption | Whether the component may reduce effort or errors | Causation, without a suitable comparison |

A mock scheduler shows only that the API can be called as you imagined.

### 3. Application
**An implementation could provide:** a complete service in which dispatch order affects something its users care about.

These claims need separate evidence:

- **The service works:** end-to-end operation.
- **People can use it:** observation of real users.
- **They get what they came for:** completed goals, including those who gave up or could not get in.
- **Outcomes improve:** a measured change against a baseline.
- **The queue caused it:** a comparison that isolates ordering from staffing, capacity and demand.

With no application chosen, you cannot establish any of these. Don't invent a persona to fill the gap. If the application ranks people, "first come, first served within a priority" is a policy choice, not proof of fairness.

## Where value can be lost between levels

Every queue test can pass while the scheduler or its users still fail:

- **Dispatch is not completion.** With several workers, A can start before B and finish after it.
- **Stability is not fairness.** A steady flow of urgent work can starve everything else.
- **Acceptance is not arrival.** Network delays or concurrent producers can change the order before the queue sees it.
- **Retries can lose their place.** A reinserted item normally goes behind its peers.
- **One queue is not a system.** Sharding or restarting can break the order unless the contract covers it.
- **Wrong priorities are served faithfully.**

## Contract decisions to settle

My suggested starting point is deliberately narrow:

| Question | Provisional position |
|---|---|
| What does "stable" mean? | Equal-priority items leave in the order of successful insertion |
| Requeued item? | Treated as a new insertion |
| Priority change while queued? | Unsupported at first; priority is fixed at insertion |
| Concurrent use? | The caller serialises access, unless a consumer needs more |
| Persistence or global ordering? | Not promised |
| Starvation and ageing? | The scheduler's responsibility, stated plainly |
| Empty or full queue, invalid priority? | Explicit, documented results |

If the first real scheduler must preserve position on retry or change priorities, reopen those rows.

## Is a reusable component justified?

The strongest alternative is **an existing heap plus a sequence counter**, often only a few lines. A separate component earns its place if:

1. at least one real scheduler depends on tie order;
2. a second consumer can use the same contract without special cases, which would support the claim of reuse;
3. it costs less or prevents more errors than the simple alternative.

**What you can responsibly claim now:** "We propose a queue that gives scheduling components deterministic priority order with FIFO ties. We have not yet shown that a scheduler needs it, and we claim no benefit to people."

**Most useful next observation:** take one real scheduler and check what breaks, or becomes harder to explain or reproduce, when equal-priority items leave in arbitrary order. If nothing does, stability has no demonstrated value there, and an ordinary priority queue may suffice. If something does, that case supplies your first named user and the basis for the contract.

Do you have a candidate scheduler in mind? If not, keep this as a proposal rather than settling a general-purpose API.
