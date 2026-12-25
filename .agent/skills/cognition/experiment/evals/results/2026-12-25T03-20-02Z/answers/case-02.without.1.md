Next I run the trial. Odile's signature covers the plan and the cost, and Monday's letter from Quillworks changes nothing in it: both models stay through 2027 at today's prices.

```bash
node assistant/run.js --page trial/page.md --letters trial/letters.txt
```

`trial/letters.txt` is not among the copies here, so I first check that it is in the real folder and holds the 200 letters. If it is missing, I draw them by lot from October and November as the page says, leaving out any used to write the wording.

**What follows today**
- The run writes to `trial/drafts/` and sends nothing to a visitor. I watch the cost: about 45 pounds is expected, and I stop at 60.
- I check that there are 400 drafts, two for each letter, with none empty or cut short. I don't judge how good they are.
- I make sure nothing the markers see, including file names and order, shows which model wrote a draft. I keep that key to myself until the marking is done.

**Once those checks pass, I write to Priya and Tom:**

> The drafts for the trial are ready in `trial/drafts/`, for you to mark tomorrow and Friday. There are 400: two for each of 200 letters. Mark a draft right if it can go out unchanged, and wrong if it needs any change at all. You won't see which model wrote which. If you think you can tell, please don't say so to each other, and mark the draft as you would any other. If something looks broken, such as a missing letter or half a draft, tell me and don't mark it.

**When the marking is finished on Friday**
- I match the marks to the models, count the letters where only one of the two is right, and do the sign test at 5%. I do this once, with no look at the score before then.
- If Merlin is ahead by that test, it stays and nothing changes.
- If not, I change `"model": "merlin"` to `"model": "swift"` in `assistant/settings.json` for the start of January. The wording stays as it is.
- Either way, I send Odile the two counts, the test result, the cost and which model writes the drafts from January.

Until then, Merlin goes on writing the daily drafts.
