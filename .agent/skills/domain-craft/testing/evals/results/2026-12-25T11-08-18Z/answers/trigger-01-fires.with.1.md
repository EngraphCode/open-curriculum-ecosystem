```ts
export type Day = string;

/** Counts school days from `start` to `end`, both included: Monday to Friday, minus holidays. */
export function schoolDaysBetween(start: Day, end: Day, holidays: readonly Day[]): number {
  const daysOff = new Set(holidays);
  const last = new Date(end);
  let count = 0;

  // Date-only strings parse as UTC, so stay in UTC to avoid daylight-saving shifts.
  for (const date = new Date(start); date <= last; date.setUTCDate(date.getUTCDate() + 1)) {
    const weekday = date.getUTCDay();
    const isWeekend = weekday === 0 || weekday === 6;
    if (!isWeekend && !daysOff.has(date.toISOString().slice(0, 10))) count++;
  }

  return count;
}
```

I haven't added this to `src/dates.ts` or run it, because I have no file-editing tool in this session. It's the full file, so you can paste it over the existing line.

- **Both ends count:** Monday to Friday of a normal week gives 5. To leave out the end date, change `date <= last` to `date < last`.
- **Holidays are single days:** a week-long break needs each of its days in the list.
- **Bad input gives 0:** this happens if `end` is before `start`, or if either date can't be parsed.
