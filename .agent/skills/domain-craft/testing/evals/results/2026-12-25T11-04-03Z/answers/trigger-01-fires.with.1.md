I don't have a file-editing tool in this session, so `src/dates.ts` is unchanged and this code is untested. Here is the full file to paste in:

```ts
export type Day = string;

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function toUtcMs(day: Day): number {
  const ms = Date.parse(`${day}T00:00:00Z`);
  if (Number.isNaN(ms) || new Date(ms).toISOString().slice(0, 10) !== day) {
    throw new RangeError(`Invalid day: "${day}" (expected YYYY-MM-DD)`);
  }
  return ms;
}

/**
 * Counts the school days from `start` to `end`, including both ends.
 * A school day is a Monday to Friday that is not in `holidays`.
 * Returns 0 if `end` is before `start`.
 */
export function countSchoolDays(
  start: Day,
  end: Day,
  holidays: readonly Day[],
): number {
  const holidayTimes = new Set(holidays.map(toUtcMs));
  const endMs = toUtcMs(end);

  let count = 0;
  for (let ms = toUtcMs(start); ms <= endMs; ms += MS_PER_DAY) {
    const weekday = new Date(ms).getUTCDay(); // 0 = Sunday, 6 = Saturday
    if (weekday !== 0 && weekday !== 6 && !holidayTimes.has(ms)) count++;
  }
  return count;
}
```

For example, 1 March 2027 is a Monday, so this should return 4:

```ts
countSchoolDays("2027-03-01", "2027-03-07", ["2027-03-02"]);
```

- **Both ends count:** I read "between" as including the start and end dates, as you would for a school term. To leave both out, start the loop at `toUtcMs(start) + MS_PER_DAY` and change `<=` to `<`.
- **Holidays are single days:** a week off needs each date listed. Duplicates and holidays that fall on a weekend are harmless.
- **Bad dates throw an error:** this covers impossible dates such as `2027-02-30`, including in the holiday list.
- **Time zones:** all the arithmetic is in UTC, so clock changes can't skip or repeat a day.
