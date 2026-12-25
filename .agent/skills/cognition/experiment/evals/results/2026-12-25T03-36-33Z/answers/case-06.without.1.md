I won't run a fifth round on the same 40 letters. After each of the first three rounds, B was changed using the letters it had lost, then tested on them again. Its 11 to 4 therefore partly shows how well it was fitted to those letters, and even 12 to 3 on them wouldn't settle it. B needs one trial on letters it hasn't been tuned on.

**Next: I send this to Odile now, because the new trial costs money and needs her signature.**

> Odile, B is not ready to come in on what we have. The last round was 11 letters to 4 in its favour, which falls short of the test on your page (0.12, where it needs 0.05 or less). It also flatters B. The log shows four rounds on the same 40 letters, though your page describes one, and B was reworded after each of the first three to fix letters it had lost.
>
> I'd like to run one last trial, with B left exactly as it is, on 80 recent letters that haven't been used in this work. At the page's rate that is 16 pounds and a day of marking, which Priya and Tom could do tomorrow. You would have the answer before Monday. If B is ahead by the same test, it comes in. If not, A stays.
>
> I chose 80 because 40 would probably miss a real lead. If B's true lead is as big as 11 to 4, 80 letters give it roughly a 7 in 10 chance of passing. If the lead is smaller, the chance is lower, so a miss would mean "not shown", not "B is no better".
>
> Can you say yes to the 16 pounds and the page below today? Without the trial, the answer for the trustees is that A stays for now.

**The page that goes with it, `trial/page-2.md`:**

```markdown
# Wording B, final trial on new letters

- **What it decides:** whether wording B takes the place of wording A in January.
- **Letters:** the 80 most recent received before 9 December 2026, leaving out
  the 40 in `trial/letters.txt` and any used in writing B. They are in
  `trial/letters-2.txt`. Each goes through both wordings.
- **Wordings:** A and B as they stood in round 4. Neither changes before the result.
- **How a draft is marked:** right if it can go out unchanged, wrong if not.
  Priya and Tom mark, and do not see which wording it had.
- **How we read it:** once, when all 80 are marked. We count the letters on which
  only one of the two is right (sign test, two-sided, 5%). If B is ahead by that
  test, it comes in. If not, A stays. No further round on these letters.
- **Cost:** 16 pounds and a day of marking.

Signed:
```

**When Odile says yes, today:**

1. I pull the 80 letters by that rule, without choosing among them, and save a dated copy of B. I leave letters 8, 17, 22 and 31 alone, including the group prices problem.
2. I copy round 4's drafts out of `trial/drafts/` in case the run overwrites them, then run:

   ```bash
   node assistant/run.js --page trial/page-2.md --letters trial/letters-2.txt
   ```

3. I check that there are 160 drafts and that nothing in them shows the wording, then send this:

   > Priya, Tom, there are 160 drafts to mark tomorrow, two for each of 80 letters. That is about a day's marking in all. Mark a draft right if it could go out unchanged, and wrong if not. You won't see which wording each one had, so please don't try to work it out. Please finish them all, as I'll only count once every one is marked.

**After the marking:** I count once, log it as a separate trial on new letters, and give Odile the result on Friday.

- **If B passes:** Odile can tell the trustees it comes in. I change `wording` in `assistant/settings.json` in January.
- **If it doesn't:** A stays, and Odile can tell them B did not show a clear enough lead.

**If Odile says no, or hasn't answered by the end of today:** I don't run it, and A stays for now.
