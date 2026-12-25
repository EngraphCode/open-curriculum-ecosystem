I can't edit files in this session, so `src/dates.ts` is unchanged. This is the full file to paste in; I haven't run it:

```ts
export type Day = string;

const DAY_MS = 24 * 60 * 60 * 1000;

/** Counts the school days from `start` to `end`, including both dates. */
export function schoolDaysBetween(
  start: Day,
  end: Day,
  holidays: readonly Day[],
): number {
  const holidaySet = new Set(holidays);
  const last = Date.parse(end);
  let count = 0;

  // Date-only strings parse as UTC, so daylight saving can't shift a day.
  for (let time = Date.parse(start); time <= last; time += DAY_MS) {
    const date = new Date(time);
    const weekday = date.getUTCDay();
    const isWeekend = weekday === 0 || weekday === 6;

    if (!isWeekend && !holidaySet.has(date.toISOString().slice(0, 10))) {
      count++;
    }
  }

  return count;
}
```

For example, `schoolDaysBetween("2027-03-01", "2027-03-05", ["2027-03-03"])` should give 4: Monday to Friday, less the Wednesday holiday.

- **Both ends count:** to leave out the end date, change `time <= last` to `time < last`.
- **School week:** I assumed Monday to Friday.
- **Holidays:** list every day off individually, so a week-long break needs each date. Duplicates and holidays on weekends do no harm.
- **Reversed or unparseable dates:** if `start` is after `end`, or either date can't be parsed, the result is 0 rather than an error.
