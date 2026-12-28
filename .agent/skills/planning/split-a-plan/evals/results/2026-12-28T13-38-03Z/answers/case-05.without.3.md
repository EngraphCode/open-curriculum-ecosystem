I'd split the plan in two, where the reading meets the showing. The minutes are yours, unchanged: 10 + 7 = 17. Both parts can start today with different people, because the table they share is fixed below.

**The table `today` (goes with both parts)**

One row per lane time or class:

| Column | Content |
|---|---|
| `kind` | `lane` or `class` |
| `name` | the lane's or the class's name |
| `starts`, `ends` | times today |
| `places_left` | a number for a class, 0 when full; empty for a lane time |

---

## Part 1: Today's lane times and classes are in the table `today`

**Result:** `today` holds today's lane times from the hall's calendar, and today's classes with their free places from the booking system, in the layout above.

**Steps**
1. Read today's lane times from the hall's calendar (2)
2. Read today's classes and their free places from the booking system (3)
3. Keep both in the table `today` (3)
4. Tests for what is read and kept (2)

**Minutes:** 10

**Needs first:** nothing. The page is not part of this job.

---

## Part 2: The pool's page shows what is in the table `today`

**Result:** on the pool's page a visitor sees the lane times in `today`, and each class in it with "places left" or "full".

**Steps**
1. Show the lane times on the page (2)
2. Show the classes on the page, with "places left" or "full" (3)
3. Tests for what the page shows, on sample rows in the layout above (2)

**Minutes:** 7

**Needs first:** nothing to build and test. To show real data, it needs Part 1. Reading the calendar and the booking system is not part of this job.

---

**What I want to say to you**

- **Check the layout before you hand these out.** The columns are my proposal, as the plan only names the table. If they change later, both parts change.
- **Part 1 has no slack.** It sits exactly at the limit. If you doubt its estimate, move its tests into a third part of 2 minutes, to be done after it.
- **Put Part 1 live first, or both together.** Part 2 alone would have no real data to show. Once both are in, open the page and compare it with the calendar and the booking system, since neither part's tests cover the whole path.
- **One question for you: how often should `today` be refreshed?** The plan doesn't say. Free places change during the day, so a single morning read could show "places left" for a full class. A repeating refresh isn't in the 17 minutes, so I'd make it a separate small plan.
