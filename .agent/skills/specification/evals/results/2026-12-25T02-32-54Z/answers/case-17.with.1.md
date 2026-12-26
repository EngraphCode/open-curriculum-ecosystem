I've closed both specification gaps in the draft of revision 3 below, but **it can't pass assessment yet**. The missing tests don't exist as far as I can tell (there is no code or test suite in this workspace), so the evidence section lists them as missing. Rewording can't fix that finding.

The values marked † are my proposals, and the owner needs to confirm them.

---

## Login throttling: revision 3

**Status:** proposed; supersedes revision 2 when adopted. Not assessed.
**Intended use:** operational reliance.
**Scope:** repeated failed logins against one account. Attempts spread across many accounts are out of scope.

**Terms**
- **Failed attempt:** a login attempt whose credentials were checked and rejected. Refused attempts are not checked, so they don't count.
- **Time:** the attempt store's clock†, read when the store records the failure. Application-server and client clocks are never used.

**Obligations**

- **O1, threshold.** When a failed attempt is recorded at time T, and it is at least the fifth for that account in the rolling window from T − 10 min to T, both ends included†, the component must start a refusal period for that account at T.
- **O2, refusal.** From T up to but not including T + 15 min†, the component must refuse every attempt for that account without checking credentials. Refused attempts do not extend the period.
- **O3, store unavailable before the check.** If the store cannot be read, or returns an error or times out, the component must refuse the attempt without checking credentials and return a "temporarily unavailable" response†.
- **O4, store unavailable after the check.** The component must record the outcome before disclosing it. If it cannot, it must return the same "temporarily unavailable" response whether or not the credentials were correct†.
- **O5, recovery.** When the store is available again, normal behaviour resumes using the records it holds. Attempts refused under O3 or O4 are not added retrospectively.

**Evidence**

| Claim | Evidence required | Status |
|---|---|---|
| O1, O2 basic behaviour | Unit tests | Reported passing for revision 2; test names, code version and results not supplied. Must be rerun against revision 3 |
| O1 window boundary | Fifth failure at 10 min − 1 ms, exactly 10 min, and 10 min + 1 ms after the first: refusal, refusal, no refusal | **Missing** |
| O2 end of refusal | Attempt at 15 min − 1 ms is refused; at exactly 15 min it is checked | **Missing** |
| Clock source | Skewed application-server clock does not change the outcomes | **Missing** |
| O3 | Read error and timeout: credentials not checked, specified response returned | **Missing** |
| O4 | Write failure with correct and incorrect credentials: identical responses, no login | **Missing** |
| O5 | Store outage and recovery: earlier records still apply | **Missing** |

Expected results come from the obligations above, not from the implementation's output.

**Open issues**
- **Blocks reliance:** the behaviour of simultaneous attempts near the threshold is unspecified. Parallel guesses could exceed five.
- **Blocks reliance:** the store timeout value is not set.
- **Owner to confirm:** a successful login does not reset the count. Revision 2 stated no reset, so none is added here.
- **Owner to accept or reject:** anyone can lock out an account by failing five times, and a jump in the store's clock can shorten or lengthen either period.

**Reassess when:** any obligation, the store, its clock or the intended use changes.

---

## Changes from revision 2
- **Kept:** five attempts, ten minutes, fifteen minutes, per account.
- **Made precise:** the window, its boundaries and its clock.
- **Added:** store failure and recovery behaviour (O3–O5).
- **Replaced:** "the unit tests pass", with a status for each claim.

## Decision for the owner
**Should logins be refused when the store is down?** I recommend yes, as drafted, because otherwise a store outage removes the brute-force protection. The cost is that nobody can log in during an outage. If that is unacceptable, O3–O5 need rewriting to allow logins, and the unprotected period must be explicitly accepted as a risk.

## To get it through assessment
1. Confirm the † choices and settle the open issues.
2. Bring the implementation into line with revision 3.
3. Write and run the missing tests, then record the results and code version in the evidence table.
4. Submit that exact revision for a fresh assessment, since the revision 2 assessment doesn't carry over.

If you point me to the code, I can help with steps 2 and 3.
