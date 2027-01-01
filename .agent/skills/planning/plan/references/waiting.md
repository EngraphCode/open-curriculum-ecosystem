# Plan: work that waits

Part of [the `plan` skill](../SKILL-CANONICAL.md). Read this when a plan under `tiers/` waits for something.

The plans command prints a work plan as ready when nothing that it states holds it back. That is no leave to start: the check does not hold the rules in `.agent/rules/planning-and-delivery.md` yet. It sees only plans that have a file. So a plan names the very thing that it waits for, or the work has no file yet.

## What a plan can say of another

Each of the three names a plan of the same level, by its `id`. What a delivery plan says holds for every work plan that serves it.

| Field                   | What it says                                                                     |
| ----------------------- | -------------------------------------------------------------------------------- |
| `waits_for`             | The other has to be `done` before this one starts                                |
| `conflicts_with`        | Both change one place, so they cannot run at once. One of the two states it      |
| `shares_interface_with` | Both keep to one contract, and neither waits. It excuses no change to one place  |

- **Name nothing that is only near it.** A wait for an earlier work plan, because that one has a file, is met too soon: the command then prints the work as ready while what it needs is not there.
- **Stopped work never meets a wait,** and the command refuses one for it. Whatever waited needs another plan to wait for, or a decision on whether it is still wanted.
- **Two open work plans that write one place** say how they stand to each other, or the command refuses them.
- **A decision that a measurement settles** names the work plan that measures in `measured_by`. That is a wait by itself, with no `waits_for`.
- **A job of the second stage** waits for every job of the first, with no `waits_for`. A job that was stopped meets that too.
- **The command refuses a step out of turn:** a change that makes a delivery plan `live` for the first time, or calls it or a work plan `done`, before what it waits for has ended, one that makes a delivery plan `live` beside a `live` one that it conflicts with, and a delivery plan that is `live` while one before it, by `place`, is still `named` or `written`.

## Work that waits for something with no plan

Such work has no file, whether it waits for a person's yes, for a pull request of others, or for a work plan that is not written yet. It is a line under Intent on its delivery plan's page, which says what the work is and what it waits for.
