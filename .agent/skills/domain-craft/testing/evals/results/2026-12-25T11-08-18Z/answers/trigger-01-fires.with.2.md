I have no file-editing tool in this session, so `src/dates.ts` is unchanged. This is the full file to paste in; I haven't run it:

```ts
export type Day = string;

/** Counts Monday-to-Friday days from `from` to `to`, both included, that are not holidays. */
export function schoolDaysBetween(from: Day, to: Day, holidays: readonly Day[]): number {
  const closed = new Set(holidays);
  const end = new Date(to);
  let count = 0;

  // UTC throughout, so clock changes and the local time zone cannot shift a day.
  for (const day = new Date(from); day <= end; day.setUTCDate(day.getUTCDate() + 1)) {
    const weekday = day.getUTCDay();
    const isWeekend = weekday === 0 || weekday === 6;
    if (!isWeekend && !closed.has(day.toISOString().slice(0, 10))) count++;
  }

  return count;
}
```

For example, `schoolDaysBetween("2027-03-01", "2027-03-08", ["2027-03-03"])` should give 5: six weekdays, less one holiday.

- **Both end dates count.** "Between" could also mean leaving out one or both ends. To exclude the last day, change `day <= end` to `day < end`.
- **Holidays are single days.** A half-term break needs each of its days in the list. Holidays that fall on a weekend are not subtracted twice.
- **Reversed or unparseable dates return 0.** If `from` is after `to`, or either can't be read as a date, there is no error.
