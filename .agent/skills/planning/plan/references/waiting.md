# Plan: work that waits

Part of [the `plan` skill](../SKILL-CANONICAL.md). Read this when a plan under `tiers/` waits for something.

The plans command prints a work plan as ready when none of its edges holds it back. It sees only plans that have a file, and only the edges written in them. So an edge names the very thing that is waited for, or the work has no file yet.

## What an edge can name

An edge of `kind: ordering` stands in `edges`, on a work plan or on a delivery plan written in full. On a delivery plan it holds back every work plan that serves it, but for one that the edge itself points to. Its `result` says what is waited for.

| What the work waits for                             | What the edge names                                                         |
| --------------------------------------------------- | --------------------------------------------------------------------------- |
| Another work plan that has a file                   | That work plan, in `plan`                                                   |
| All of a delivery plan that has a file              | That delivery plan, in `plan`                                               |
| A part of a delivery plan                           | The work plan that makes that part. Until that has a file, nothing names it |
| Something outside the plans, such as a person's yes | The pull request that will record it, in `pull_request`                     |

- **Name nothing that is only near it.** An edge to an earlier work plan, because that one has a file, is met too soon: the command then prints the work as ready while what it needs is not there.
- **Stopped work never meets an edge.** Whatever waited for it needs a new edge, or a decision on whether it is still wanted.
- **An edge to a pull request holds until somebody takes it out.** The command does not look at the pull request.

## A pull request that is not open yet

Once it is open, as a draft too, name it by its web address. Before that, name it by the `id` of a delivery plan and its own, in quotes, such as `"<id of the delivery plan>#answer"`. That delivery plan is written in full, and has an entry for it in `pull_requests`:

- the entry has that `id`, its `repository` and `risk: plain`;
- it stands before the pull request that carries the work that waits;
- its `work_plans` names the work plan that waits for the answer, though this pull request carries no work. In every other entry, `work_plans` names only work that the pull request carries;
- the work plan that waits is listed also under the pull request that carries its changes.

## Where work stands that has no file

It is a line on its delivery plan's page, which says what the work is and what it waits for. This holds whether or not the delivery plan is live, and also where what it waits for belongs to another delivery plan.

- **On a delivery plan that is only named,** the line stands under Intent.
- **On one written in full,** it stands under "Settled here".

A delivery plan written in full lists at least one pull request, with a work plan that has a file.

**A strategic plan has no `edges`.** It says what it waits for, and why, under "Settled here".
