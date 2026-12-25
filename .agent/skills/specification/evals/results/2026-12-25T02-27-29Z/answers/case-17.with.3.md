I've drafted revision 3, but **I can't make it pass by rewriting the evidence section.** The missing tests have to be written and run, and you need to confirm the choices I've proposed. I found no code or tests in the working directory, so this rests only on your message, and I haven't saved it to a file.

# Login throttling: specification, revision 3 (draft)

**Standing:** proposed, not adopted. Usable for discussion and test writing, not for operational reliance. Revision 2 stays on record.
**Adopter:** not named.

## Duties

| # | Duty | Status against revision 2 |
|---|---|---|
| D1 | When an account's fifth failed attempt falls within ten minutes of the first of those five, further attempts for that account are refused for fifteen minutes. | Kept |
| D2 | The window is rolling. Five failures count if the fifth is recorded **10:00 or less** after the first. | Proposed clarification |
| D3 | All times come from one clock, **the attempt store's**, read when the failure is recorded. Login servers' own clocks are never used. | Proposed, fills gap |
| D4 | Refusal starts when the fifth failure is recorded (T). Attempts are refused from T until just before T+15:00, and accepted for checking from T+15:00. | Proposed clarification |
| D5 | A refused attempt is not checked against credentials, does not count as a failure and does not extend the refusal. | Proposed clarification |
| D6 | If the store cannot be read, or does not answer within the timeout, the attempt is **refused** as "temporarily unavailable" and an operational alert is raised. | Proposed, fills gap |
| D7 | If a failed attempt cannot be recorded, the login still fails and an alert is raised. That failure may go uncounted. | Proposed, fills gap |
| D8 | When the store recovers, normal checking resumes using the counts and refusals it still holds. | Proposed, fills gap |

**Reason for D6:** D1 makes refusal unconditional, and allowing attempts through would remove throttling whenever the store is down. The cost is that **nobody can log in during a store outage**. The alternative is to allow attempts and alert, which keeps logins available but unthrottled.

**Not promised:** protection against guesses spread across many accounts, or preservation of counts if the store loses data.

## Evidence

| Claim | Required check | Standing today |
|---|---|---|
| D1 | Five failures cause refusal; four do not | Revision 2 reports that unit tests pass; coverage, run and code version not supplied. Recheck against revision 3 |
| D2 | Fifth failure at 9:59, 10:00 and 10:01 after the first: refused, refused, not refused | **No test shown** |
| D3 | Login servers with skewed clocks give the same result | **No test shown** |
| D4 | Attempts at T+14:59 and T+15:00: refused, checked | **No test shown** |
| D5 | Attempts during refusal leave its end time unchanged and never reach the credential check | **No test shown** |
| D6 | Store down, and store slower than the timeout: refused, with alert | **No test shown** |
| D7 | Store fails between the credential check and recording: login fails, with alert | **No test shown** |
| D8 | Store restored during an active refusal: refusal still applies | **No test shown** |

For each run, record the code version, date, environment and result. D3 and D6–D8 also need an integration run against the real store, since a mocked store cannot show its actual clock or failure behaviour.

## Open points

No holder is named for any of these. Each blocks operational reliance until it is settled or accepted by someone with authority.

1. **Store outage:** refuse (D6) or allow?
2. **Store timeout:** no value was given. The D6 slow-store test needs one.
3. **Successful login:** does it clear earlier failures? Revision 2 doesn't say.
4. **Simultaneous attempts:** may guesses already in progress when the fifth failure lands still complete? If so, more than five could be checked.
5. **Deliberate lockout:** anyone who knows an account name can lock its owner out. Is that accepted, and is there a recovery route?
6. **Unknown account names:** are they throttled identically? If not, the difference may reveal which accounts exist.

---

## Next steps

1. **Choose the outage behaviour.** I recommend refusing, unless login availability matters more to you than throttling.
2. **Settle the other open points**, then have the adopter approve the duties.
3. **Bring the code into line, then write and run the tests.** Record the actual results in the evidence table.
4. **Have that exact version reassessed.** The revision 2 assessment doesn't carry over, and any later change to the duties, code, store or intended use reopens the question.

If you point me to the code and the tests, I can check them against this draft.
