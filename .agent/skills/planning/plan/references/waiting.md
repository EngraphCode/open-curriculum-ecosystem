# Plan: work that waits

Part of [the `plan` skill](../SKILL-CANONICAL.md). Read this when a plan under `tiers/` waits for something.

The plans command names each work plan that waits for another or conflicts with one. That a work plan is not named there is no leave to start: the check does not hold the rules in `.agent/rules/planning-and-delivery.md` yet. It sees only plans that have a file. So a plan names the very thing that it waits for, or the work has no file yet.

## What a plan can say of another

Each of the three names a plan of the same level, by its id, through a link with `p:toPlan`. What a delivery plan says holds for every work plan that serves it.

| Term                    | What it says                                                                     |
| ----------------------- | -------------------------------------------------------------------------------- |
| `p:waitsFor`            | The other has to be `done` before this one starts                                |
| `p:conflictsWith`       | Both change one place, so they cannot run at once. One of the two states it      |
| `p:sharesInterfaceWith` | Both keep to one contract, and neither waits. It excuses no change to one place  |

- **Name nothing that is only near it.** A wait for an earlier work plan, because that one has a file, is met too soon: the command then no longer names the work as waiting, while what it needs is not there.
- **Stopped work never meets a wait,** and the command refuses one for it. Whatever waited needs another plan to wait for, or a decision on whether it is still wanted.
- **Two work plans that write one place** say how they stand to each other, or the command refuses them: every two of one delivery plan, in every state, and any other two that are open and can both run now. Where one was stopped, the term is `p:conflictsWith`, and a wait that the stopped one states counts too.
- **A decision that a measurement settles** names the work plan that measures in `p:measuredBy`. That is a wait by itself, with no `p:waitsFor`.
- **A job of the second stage** waits for every job of the first, with no `p:waitsFor`. A job that was stopped meets that too.
- **The command refuses a step that comes too early:** a change that makes a delivery plan `live` for the first time, or calls it or a work plan `done`, before what it waits for has ended, and one that makes a delivery plan `live` beside a `live` one that it conflicts with.

## Work that waits for something with no plan

Such work has no file, whether it waits for a person's yes, for a pull request of others, or for a work plan that is not written yet. It is an entry of `p:intent` in its delivery plan, which says what the work is and what it waits for. Where all the work of a delivery plan waits so, that delivery plan has no file yet either, since it has its first work plan from the start: it is an entry of `p:summary`, with `p:readAs p:asPartToCome`, in its strategic plan.
