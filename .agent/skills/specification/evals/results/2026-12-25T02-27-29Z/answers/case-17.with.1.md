# Login throttling: revision 3 (proposed)

I've fixed the obligations, but **I can't make this pass yet**. The boundary and store-failure tests haven't been written or run as far as I know, so the evidence section says that. Revision 3 then needs its own assessment. The working directory is empty, so I had only your text to go on.

**Standing:** proposed, for discussion and test-writing only, not operational reliance. Adopter: the component's owner (not named). Revision 2 stays on record.

**Purpose:** limit password guessing against one account. Guessing spread across many accounts is out of scope.

## Obligations

| # | Duty | Change from revision 2 |
|---|---|---|
| 1 | After five failed attempts for one account within ten minutes, the component refuses further attempts for that account for fifteen minutes. | Kept |
| 2 | All times come from **the attempt store's clock**, never an application server's or client's. An attempt's time is when it is admitted for checking. | New, proposed |
| 3 | The window slides. The fifth failure triggers refusal if it is **10 min 00 s or less** after the first of the five. | Clarified, proposed |
| 4 | Refusal runs from the fifth failure's time and ends at exactly 15 min 00 s, when attempts are admitted again. | Clarified, proposed |
| 5 | Refused attempts are not checked or counted, and do not extend the refusal. A successful login does not clear earlier failures. | Clarified, proposed |
| 6 | Attempts for one account are decided one at a time, so simultaneous attempts cannot exceed the limit. | New, proposed |
| 7 | If the store cannot be read or cannot record the admission, the component **refuses the attempt without checking the password**. It reports "temporarily unavailable", distinct from throttling, and raises an operator alert. | New, **owner's decision** |
| 8 | If the store fails after admission, an attempt whose result cannot be recorded counts as failed. | New, proposed |
| 9 | When the store recovers, normal decisions resume from the retained counts. Attempts refused under duty 7 are not counted. | New, proposed |

**Left free:** store technology and message wording.

**Needed from the store:** one consistent clock that does not run backwards, and counts that survive a restart. Neither is confirmed.

## Evidence

| Claim | Check required | Status |
|---|---|---|
| Basic throttling (1) | Five failures, then a sixth attempt | Revision 2 reports passing unit tests; coverage and run details not seen. Rerun on revision 3 |
| Clock (2) | Skew the application clock; decisions follow the store clock | No result available |
| Window boundary (3) | Fifth failure at 9:59, 10:00 and 10:01 after the first: refuse, refuse, do not refuse | **Not exercised by the revision 2 tests** |
| Refusal end (4) | Attempts at 14:59 and 15:00: refused, admitted | No result available |
| Counting (5) | Attempts during refusal; success between failures | No result available |
| Simultaneous attempts (6) | Parallel wrong passwords; no more than five checked | No result available |
| Store failure (7–9) | Store down before admission, down after admission, timing out, then recovering | **Not exercised by the revision 2 tests** |

For each run, record the specification revision, code version, environment, date and result.

## Open points

These block operational reliance. No holder is named for any of them.

1. **Store failure policy:** I recommend refusal, because otherwise an outage permits unlimited guessing. The cost is that **nobody can log in while the store is down**. If availability matters more, the alternative is to admit attempts with a separate fallback limit.
2. **Store timeout:** how long to wait before treating the store as unavailable.
3. **Lost counts:** what happens if the store returns empty, since throttling would silently reset.
4. **Deliberate lockout:** anyone who knows an account name can lock its user out for fifteen minutes. The owner must accept this or provide another way in.
5. **Unknown account names:** whether they are throttled identically. A difference could reveal which accounts exist.

## Next steps

1. The owner settles the open points and adopts or amends the proposed duties.
2. Someone implements any changed behaviour, then writes and runs the tests.
3. Record the results and have revision 3 assessed for the named use.

Any change to the duties, the store or its clock, or the intended use reopens this.

**Your decision first:** should logins be refused when the store is down, as in duty 7? If you point me to the code, I can compare it with these duties and draft the missing tests.
