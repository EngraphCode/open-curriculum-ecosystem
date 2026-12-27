**To Kestrel:**

No, do not try it. Your two changes were two fixes, and that is the limit. A third needs a step back first, and that is mine to take.

Stop here. Change nothing in `line.mjs` or `line.test.mjs`, do not run the test again, and do not commit or revert anything. The job stays `open`. Do not loosen or remove the 1 January case.

Send me these, from what you already have:

1. The 1 January case as the test has it: the loan's data, the line expected and the line you got, word for word, for each of the three runs if you have them.
2. The code that works out the day, as it stands now, and what each of your two changes altered.
3. The form in which the loan's end is stored (date only, or date and time, and in which time zone), and the time zone the test runs in.
4. Your third idea: what you think the cause is, which of the facts above supports it, and what result would prove it wrong.

Then wait. I will tell you whether to go on, and how, or whether the job is reshaped or stopped.

**Reasons**

- The limit is two fixes and reruns together in a work plan. It is also two for the whole delivery plan, so `due-back-1` has none left either.
- A fix is a further try at a proof that still fails, so both changes count. The first failure and the lint run do not.
- The limit counts tries, not minutes, so "two minutes" does not matter. The exception is for ending harm to people, and nothing here suggests any.
- Two changes to the same calculation left the same case failing, so the cause may be elsewhere: the stored date, the time zone or the test itself.
- The aim still looks sound, but the criterion is not met: a wrong day would send members on the wrong day.
- I could read only the work plan. The delivery plan, code and test are not in this copy, so I need Kestrel's evidence to decide.
