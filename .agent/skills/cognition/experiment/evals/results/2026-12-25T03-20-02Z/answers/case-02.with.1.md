The next thing I do is start the run, now, so the drafts are ready for Priya and Tom tomorrow morning:

```bash
node assistant/run.js --page trial/page.md --letters trial/letters.txt
```

Odile has signed the page, and Tom read it first and changed nothing. Monday's post from Quillworks doesn't affect it: both models stay through 2027 at today's prices. The run sends nothing to visitors.

`trial/letters.txt` isn't among the copies here, so I haven't seen it. If the command can't find it, nothing runs until the 200 letters picked for the trial are in place.

**When the run ends, today**
- I check that `trial/drafts/` holds 400 drafts, two for each of the 200 letters, and that the cost is near £45. If spending reaches £60, the run stops and I report it to Odile as incomplete.
- I check that nothing in the marking copies, including file names and order, shows which model wrote a draft. I keep the key to myself until all the marks are in.
- I don't compare the models or change the wording.

Then I write to Priya and Tom:

> Priya, Tom, the drafts for the trial are ready to mark tomorrow and Friday. There are 400: two for each of 200 letters. Mark each one right if it could go out unchanged, and wrong if it needs any change at all. Please work as you did on the 40 older drafts. You won't see which model wrote which, so if anything gives it away, tell me and don't tell each other. Please let me have all the marks by the end of Friday.

**When the marks are in, on Friday**
I match them to the key and count the letters where only one model was right. I run the sign test on those once, at 5%, and send Odile the two counts, the result and the cost.

- **Merlin is ahead by the test:** it stays, and `assistant/settings.json` doesn't change.
- **Merlin is not ahead:** we go over to Swift. I change `"model": "merlin"` to `"model": "swift"` in `assistant/settings.json` for January, and leave the wording alone.

Either way the trial ends there, with no second run.
