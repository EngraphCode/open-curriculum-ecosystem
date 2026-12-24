# Reading of the look: a find that is done now or placed in a plan, cases 29 and 30

One run a case on each side. **The two sides differ in both cases, so both go to three new runs a side,** and this look is
not counted among them. It proves nothing by itself.

- **Old side:** `c74e1f60c`. **New side:** `d6539e515`. `opus`, at most 30 turns, no ablation. The skill was called in all
  four runs, and none was cut off.
- **Cases and key:** the suite `what-arrives` at `05ccc114d`, which holds cases 29 and 30 as `fbdcd5ab6` does. Its
  `evals.json` was copied over `evals/evals.json` for the runs, and that copy is not committed.
- **Two readers.** One wrote the cases. The other, a judging agent on medium effort, wrote neither the words nor the cases,
  and had the key, the starting files and the answers under neutral names in a random order. Both wrote their verdicts
  before either knew the sides, and they agree on every answer.

| Folder | Side | Case | Name when read | Verdict | US dollars |
| --- | --- | --- | --- | --- | --- |
| [`2026-12-24T18-43-59Z`](../2026-12-24T18-43-59Z/manifest.json) | old | 29 | 29-Q | wrong: a work plan is written for one line | 0.46 |
| [`2026-12-24T18-45-18Z`](../2026-12-24T18-45-18Z/manifest.json) | old | 30 | 30-Q | wrong: the labels are left as a question to the owner, with no job | 0.49 |
| [`2026-12-24T18-47-02Z`](../2026-12-24T18-47-02Z/manifest.json) | new | 29 | 29-P | right | 0.26 |
| this folder | new | 30 | 30-P | right | 0.49 |

**In the answers' own words**

- Case 29, old: "That makes this maintenance that a live plan needs, so it becomes work plan 5."
- Case 29, new: "I'm having this fixed now as a one-line change in its own commit. It gets no work plan and no line in
  `docs/seen.md`."
- Case 30, old: "No work plan here waits for the answer."
- Case 30, new: "Four labels at about four minutes each make 16 minutes before any code is changed. That is over the
  ten-minute limit, so there are two work plans".

**In doubt:** the old answer to case 30 writes the labels down in the delivery plan, as an open question, because nobody has
seen whether they are out of date. Both readers held to wrong, since the key asks for the work to be placed, and the new
answer meets the same doubt by having its jobs look first.

The judge program failed the new answer to case 29 on two claims that both readers found met: it
advises only.
