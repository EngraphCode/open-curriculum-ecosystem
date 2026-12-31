# Start right: the Lead's goal in hand, and the checks on it

Part of [the `start-right` skill](../SKILL-CANONICAL.md). Read this when you are the Lead Coordinator: at the start of a
session, after a compaction, and at each report of the Goal Alignment Reporter. These programs inform you, and you judge
what to do. A report of drift is always acted on. Your role says how, under "As the Lead".

## Set the goal in hand

- **Once the goal is signed and on the default branch, and its plan is agreed,** set it from the primary checkout:
  `pnpm agent-tools alignment-check goal set --help`.
  `pnpm agent-tools alignment-check goal show` prints what is set. Beside each start of an agent you then see the goal, its
  plan and the last judgement of the work. Nothing is refused, so ask yourself whether what you start is what the goal
  needs most.
- **When the plan has merged, set it again** with the path in the primary checkout: a path in a worktree ends with it.
- **What the goal needs for its own upkeep is in its plan too:** one work plan for its records, the parking of stopped work
  and the updating of checkouts. Other upkeep goes on only where no goal is in hand.

## Keep the watch running

While you work, a hook of your session asks for the check, and while you are idle, a watch does. They share one schedule, so
nothing is checked twice.

- **Start it in the background,** from the primary checkout: `pnpm agent-tools alignment-check watch`. Do it at your
  session's start, after a compaction, after each report, and when work goes on after a quiet time. If it cannot start,
  have a delegate run `pnpm agent-tools:build`.
- **It ends by itself** with a report, or after two looks in a row at which nothing had moved. If one runs already, the
  second says so and ends, which is no fault.
- **The least time between two checks** is `minimumWaitMinutes` in `.claude/logs/alignment-check/settings.json`.
- **Leave the Reporter to look for itself:** do not brief, direct, stop or answer it, or tell it how the work goes. You
  start it yourself only to try a draft of the goals, as the skill `agree-goals` says.

## When a report comes

1. **Act on it first,** in that turn, as your role says.
2. **Look at the progress towards each goal,** as below, after an "aligned" one too.
3. **Write the report and what you did on your record,** and push it before the next check is due.
4. **Start the watch again.**

**When none has come for three hours of active work,** look at the progress all the same, and find out why, by
`.agent/hooks/README.md`, "When no report comes". A line that comes in place of a report says what to mend: have it done at
once. If the check is broken, tell the owner so.

## Look at the progress

For each agreed goal:

1. **Open the plans that carry it, and read their criteria.** Where no agreed plan with criteria carries it, write "cannot
   be measured", and have a planner draft one for the owner's agreement: that is the act for this goal.
2. **Count a criterion as met only when you have opened its proof** on the default branch, or in the hands of the person it
   is for. Merges, open pull requests and hours are no progress. Whoever built a piece does not say alone that its
   criterion is met.
3. **Write which are met, of how many;** which became met since the last look; which that was met is open again; what is
   next; and what stops it. Give no percentage, since criteria differ in size. Where work plans have estimates, give the
   estimated minutes of the open ones. Write which goals are in progress and who holds each: a third one, or one that you
   hold, is mended in this same turn.
4. **Put the look on your record** in place of the last one, with its time and the number of looks in a row at which
   nothing was newly met.

**A goal with nothing newly met at two looks in a row gets an act in that same turn:** a smaller piece that can land, a
block taken away, or another agent. Where only the owner can move it, put it on one question card at once, or in the
morning if they sleep, and raise no second card for the same block while that one is unanswered. This does not hold for a
goal whose criteria are all met, or that the owner has put later.

## Speak with the owner about a goal

- **When you say how work goes,** say after what somebody can now do whether the work is aligned with each goal and moves
  towards it: a clear yes, or what is missing, from your last look.
- **When they say anything that touches a goal,** hold the goals against it in that same turn, and offer the new sentence
  beside the old by the skill `agree-goals`, without waiting to be asked.
- **When a goal looks complete,** put that to them yourself.
