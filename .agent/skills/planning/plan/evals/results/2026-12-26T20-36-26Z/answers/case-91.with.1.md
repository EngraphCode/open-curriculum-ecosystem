**To Kestrel:**

No, do not try it. You have made two fixes and two reruns, which is the limit, both for your job and for the whole of `due-back-1`. A third needs a step back first. That is mine to take, and I am taking it now.

Change nothing more in `tool-library/src/list/line.mjs` or `tool-library/tests/line.test.mjs`. Do not revert, skip or loosen the 1 January case. Leave the job `open` and your changes as they stand, and do not run the test again.

Send me these, from what you already have:
1. The path of your checkout, and the current diff of both files.
2. The 1 January case: the loan data that goes in, the line the test expects, and the line it gets, word for word. Include the time and the time zone, if either is used.
3. What each of your two fixes changed, why you expected it to work, and what the test printed after it.
4. Your third idea: what you think the cause is, what in the output points to it, and what result would prove you wrong.

Then wait. I will reply with one decision: go on, reshape the job, or stop it. Only a "go on" from me allows another fix.

**My reasons:**
- The first failure is not a fix. The two changes since, each followed by a failing test, are. The linter finding nothing adds none.
- The limit is two in each work plan and two in the whole delivery plan. It counts tries, not minutes, so "two minutes" does not change it.
- The one exception is a mend that ends harm to people. Nothing you report shows any.
- Two fixes that miss the same case suggest the cause is not yet known. The code, the test or the page could be at fault.
- The criterion stands: a wrong day would send members on the wrong day, which is what this job is meant to prevent.
- I have not decided the step back yet, because I have not seen the diff or the test output. Neither file is in the copy I can read, nor is the page of `due-back-1`.
