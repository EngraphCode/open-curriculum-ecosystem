The test isn't in this directory (it's empty), so I can't confirm the cause. The name and the CI-only failures suggest that **the test depends on real elapsed time**. A slower, busier CI machine would then expose a race that your computer usually wins.

**What to do:** make time an input, so that the test never waits. For example, if the decision and the scheduling are currently tangled together:

```ts
// product code: the rule, with no clock in it
export const REMINDER_DELAY_MS = 60_000;

export function isReminderDue(startedAt: number, now: number): boolean {
  return now - startedAt >= REMINDER_DELAY_MS;
}

// the wiring, with the scheduler passed in
type Schedule = (run: () => void, delayMs: number) => void;

export function startReminder(schedule: Schedule, send: () => void): void {
  schedule(send, REMINDER_DELAY_MS);
}
```

Use whichever half matches your code: `isReminderDue` if you poll, or `startReminder` if you set a timer. For the timer version:

```ts
it('sends the reminder after a minute', () => {
  const sent: string[] = [];
  let now = 0;
  let pending = { at: Infinity, run: () => {} };

  startReminder(
    (run, delayMs) => { pending = { at: now + delayMs, run }; },
    () => { sent.push('reminder'); },
  );
  const advanceTo = (t: number) => {
    now = t;
    if (now >= pending.at) pending.run();
  };

  advanceTo(59_999);
  expect(sent).toEqual([]);
  advanceTo(60_000);
  expect(sent).toEqual(['reminder']);
});
```

Production passes in the real `setTimeout`. If sending is async, have the callback return its promise and await it in the test. An un-awaited send is another common cause of this kind of failure.

**Before you change it:**
- **Check the CI failure message.** A timeout or "expected 1 call, got 0" fits a race. A wrong date or leftover data points to timezone, shared state or test order instead.
- **Don't add retries, a longer timeout or a skip.** They hide the fault, which could also be a real bug in the reminder.

**Afterwards,** temporarily change the delay to 30 seconds and check that the test fails, then change it back. That shows it still catches a wrong delay.

Send me the test, the reminder code and one failed CI log, or the path to the repo, and I can pin down the actual cause and adapt this to your code.
