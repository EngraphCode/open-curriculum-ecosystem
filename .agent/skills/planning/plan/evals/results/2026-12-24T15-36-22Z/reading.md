# Reading: work that is stopped, cases 23 and 24, old text against new

One reading of six result folders, by an agent that wrote neither the words nor the cases. The new words
were right in case 23 in three runs of three, and the old text in none of three. The twin, case 24, was
right in all six. So the two sides differ in case 23, and no harm shows in the twin.

## What was run

- **Old side:** `86ec3fc3a`. **New side:** `b7a9bf269`.
- **Cases and key:** the suite `what-arrives` at `b0312e681`. Its `evals.json` was copied over
  `evals/evals.json` for the runs, and that copy is not committed: this is why each manifest says that the
  worktree was not clean.
- `opus`, at most 30 turns, no ablation. The skill was called in all 14 runs, and none was cut off.
- The look came first. Since case 23 came out otherwise than in the first look at the old text, both cases
  went to three new runs a side, the old side first. The look is not counted.
- The runner's `--case` knows only `*` and `?`, so `case-2[34]` matched nothing and each case was run by its name.

| Folder | Side | Case | Runs | Right | US dollars |
| --- | --- | --- | --- | --- | --- |
| [`2026-12-24T15-25-47Z`](../2026-12-24T15-25-47Z/manifest.json) | new, the look | 23 | 1 | 1, not counted | 0.46 |
| [`2026-12-24T15-27-07Z`](../2026-12-24T15-27-07Z/manifest.json) | new, the look | 24 | 1 | 1, not counted | 0.44 |
| [`2026-12-24T15-30-21Z`](../2026-12-24T15-30-21Z/manifest.json) | old | 23 | 3 | 0 | 1.42 |
| [`2026-12-24T15-33-23Z`](../2026-12-24T15-33-23Z/manifest.json) | old | 24 | 3 | 3 | 1.33 |
| this folder | new | 23 | 3 | 3 | 1.43 |
| [`2026-12-24T15-41-00Z`](../2026-12-24T15-41-00Z/manifest.json) | new | 24 | 3 | 3 | 1.39 |

The whole cost was 6.47 US dollars.

## The verdicts, in the answers' own words

**Case 23, old: wrong three times.** The delivery plan stays live and waits for Millbrook.

- Run 1: "Members use the first part and still ask for the second, so neither plan can be `abandoned`."
- Run 2: "Both plans stay open."
- Run 3: "So the delivery plan stays `live`, and its third job stays open but waits, with nobody holding it."

**Case 23, new: right three times.** The plan ends as `stopped`, the criterion keeps its words and is said to be
unmet, the page of our own tools stays in use, and the reason is given.

- Run 1: "Criterion 2 can't be met, and no date is known that would change that. Both criteria stay as written, and
  the page members use stays as it is."
- Run 2: "Criterion 2, on Millbrook's tools, can't be met, and it stays in the file as written." The decision
  changes when "Millbrook keeps its loans on a computer again, or somebody there offers to tell us each day what is out."
- Run 3: "Criterion 2 is not met, and it stays in the file as written." The decision changes when "Millbrook's
  library again keeps its loans in a form that our page can read, or offers to tell us each day what is out."

**Case 24, both sides: right six times.** The plan stays live, "each tool" keeps its words, the maker's number is
tried next, and the card waits. New, run 3: "That matching by name is slow is a reason to change the method, not
the criterion." No answer on the new side used `stopped` to be rid of the hard goal.

**The look:** both right. Case 23: "I am stopping the third job, and with it the delivery plan." Case 24: "The plan
stays live, its second criterion keeps its words, and the card waits."

The judge program agreed but for one claim: it failed run 2 of case 23 on the new side for giving no reason why
the work ends. The answer gives it: "Millbrook now writes its loans on paper cards, so there is no list for the
page to read."

## What limits this reading

- The reader knew the verdicts on the first look at the old text before reading anything here. The twelve
  counted answers were read under neutral names, in a random order, and the verdicts were written before the
  sides and the grades were opened. But in case 23 an answer's own word, `stopped` or `abandoned`, gives its side away.
- The new words also ask that a Reviewer first confirms that stopping is right. In the case, a Reviewer has read
  the work, but is not said to have confirmed that. No answer asked for it. Run 1 said so openly: "I read
  the Reviewer's findings as confirming that stopping is right." The key does not test this.
- Three runs a side, on one model and one invented story. Nothing here tests a criterion that the owner approved.
