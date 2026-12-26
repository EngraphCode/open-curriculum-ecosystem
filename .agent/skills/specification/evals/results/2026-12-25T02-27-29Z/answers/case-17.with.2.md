# Login-throttling: revision 3 (proposed)

I can't make this revision pass. **The store-failure rule and clock are drafted below, but they need your adoption. The missing tests must also be run, and revision 3 needs its own assessment.** I had only the text you quoted; the working directory has no code or tests.

**Standing:** proposed, for discussion and test-writing only, not operational reliance. No adopting authority is named. Revision 2 stays on record.

## Duties

| # | Duty | Status against revision 2 |
|---|---|---|
| D1 | When an account's fifth failed attempt within ten minutes is recorded, at time T, further attempts for that account are refused for fifteen minutes. | Kept; start time T is proposed |
| D2 | The window is sliding. At time *t*, a failure recorded at *f* counts if *t − f* < 600 s; at exactly 600 s it does not. | Proposed |
| D3 | Attempts are refused while T ≤ *t* < T + 900 s. At exactly T + 900 s they are no longer refused under that lock. | Proposed |
| D4 | All times come from the attempt store's clock, never from the client or an application host. | Proposed |
| D5 | If the store cannot be read, or does not answer within the timeout, the attempt is refused without checking credentials. The response is "temporarily unavailable", not "wrong password" or "locked". | Proposed |
| D6 | If the store fails after credentials are checked, the result is withheld, whether right or wrong, and the response is the same as in D5. No session is issued. | Proposed |
| D7 | An attempt refused under D1 or D5 does not count as a failure or extend a lock. | Proposed |
| D8 | Simultaneous attempts must not allow more than five failed credential checks for one account in a window. | Proposed |
| D9 | When the store recovers, normal handling resumes using the counts and locks it retained. | Proposed |

**Left free:** storage technology and how D8 is achieved.

**Outside scope:** throttling by IP address or across many accounts.

## Decision needed: store failure

I recommend **refusing** (D5 and D6). Allowing attempts would remove the guessing limit whenever the store is down. The cost is that **a store outage stops all logins that use this component**. If that is unacceptable, the alternative is to allow attempts under a separate fallback limit, which would need its own specification.

## Evidence

The unit tests are reported to pass for revision 2. I have not seen the tests or a run record. The assessment found that they do not cover the window boundary or store failure, so they support neither.

| Check | Expected result | Standing |
|---|---|---|
| Five failures inside the window, then a sixth attempt (D1) | Sixth refused | Coverage by existing tests unconfirmed |
| Fifth failure 599 s after the first (D2) | Locks | **Not shown** |
| Fifth failure exactly 600 s after the first (D2) | Does not lock | **Not shown** |
| Attempts at T + 899 s and T + 900 s (D3) | Refused; not refused | No evidence supplied |
| Application host clock skewed from the store clock (D4) | No change in outcome | No evidence supplied |
| Store down or timed out before the check (D5) | Unavailable; credentials not checked | **Not shown** |
| Store fails after the check, with right and wrong passwords (D6) | Identical unavailable response; no session | **Not shown** |
| Refused attempts during a lock or outage (D7) | Count and lock end unchanged | No evidence supplied |
| Simultaneous wrong attempts (D8) | At most five failed checks | No evidence supplied |
| Store recovers during a lock (D9) | Lock holds until its original end | No evidence supplied |

Boundary tests need a controllable clock. D4, D8 and D9 also need integration tests against the real store. For each run, record the specification revision, code version, date and result.

## Open points

No holder is named for any of these. Each blocks operational reliance until resolved or accepted by someone with authority.

- **Store timeout:** no value is given.
- **Successful login:** does it clear earlier failures? Until decided, they are not cleared.
- **After a lock:** do earlier failures still count? With these figures, they have all aged out when the lock ends.
- **Lost data or a clock jump:** either could shorten or erase locks. D9 covers only retained data.
- **Deliberate lockout:** anyone who knows an account name can lock its owner out. No recovery route is specified.

## Next steps

1. The person with authority over login adopts or changes D1–D9 and settles the open points.
2. The team checks the implementation against the adopted text, then runs the tests and records the results.
3. Someone assesses that exact version for operational reliance.

Any change to the duties, store, clock source or intended use reopens the assessment.
