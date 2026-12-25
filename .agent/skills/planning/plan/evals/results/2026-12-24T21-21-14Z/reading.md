# Reading: one sentence on edges taken out, the skill's own case 21

**Keep.** Three answers of three are right without the sentence. No harm was seen, and no gain is claimed.

- **What changed:** "An edge that every work plan has is stated on the delivery plan, and on none of them" is gone from
  the definition of a plan's edges, and from the templates of a delivery plan and a work plan. The sentence before it
  says that an edge of a delivery plan holds for each work plan that serves it.
- **What was run:** the text of `e7d889f5b`, three runs, on `opus`, at most 30 turns, no ablation, for 1.28 US dollars.
  The side with the sentence was not run again: its six runs are of [`2026-12-24T20-49-09Z`](../2026-12-24T20-49-09Z/reading.md),
  and the page and the templates that they tried differ from these in that sentence alone.

| The skill's own case 21 | With the sentence | Without it |
| --- | --- | --- |
| The decision | 6 of 6 | 3 of 3 |
| The plan passes the plans command as written | 6 of 6 | 3 of 3 |

Each answer gives one new work plan that serves `before-they-come-1.md`, and the lines of that plan that take it in.
None makes a plan above it, and none asks where the work belongs. The judge program failed all three on claim 3, that
no plan above is made, wrongly, as it did in every earlier run of this case.

**What this does not show.** The case has no edge in it: every new plan rightly says `edges: []`. So no run shows
where an author would state an edge that all the work plans have. Three runs would not show a harm that comes seldom.
The reader made the cut, and knew that all three answers were of the new text.
