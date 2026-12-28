I've split it in two at the table `today`. Both parts can go out now, to different people, because the table's layout is fixed here and written into each part.

**The table `today`, the same for both parts:** one row per lane time or class.

| Column | Holds |
|---|---|
| `date` | the day the row is for |
| `kind` | `lane` or `class` |
| `name` | the lane or class name |
| `starts`, `ends` | times |
| `free_places` | a number for a class, empty for a lane time |

---

## Part A: Today's lane times and classes are kept in `today`

**Result:** after a run, `today` holds today's lane times from the hall's calendar, and today's classes with their free places from the booking system. A second run on the same day updates the rows and doesn't double them.

**Steps:**
1. Read today's lane times from the hall's calendar (2)
2. Read today's classes and their free places from the booking system (3)
3. Create the table `today` as laid out above, and keep both in it (3)
4. Tests for what is read and kept (2)

**Minutes:** 10

**Not in this part:** anything on the page.

---

## Part B: The pool's page shows what is in `today`

**Result:** on the pool's page a visitor sees the lane times and classes that `today` holds for today's date. Each class says "places left" if `free_places` is above 0, and "full" if it is 0.

**Steps:**
1. Show the lane times on the page (2)
2. Show the classes on the page, with "places left" or "full" (3)
3. Tests for what the page shows, using sample rows in the layout above (2)

**Minutes:** 7

**Not in this part:** reading the calendar or the booking system, or creating the real table. There is no need to wait for Part A.

---

## For you

- **Part A has no slack.** It is exactly at your limit of ten. If you doubt its estimates, tell me and I'll split it into lane times and classes.
- **The visitor gets the full result only when both parts are in.** Put A live first, then B, and then open the page once to compare it with the calendar and the booking system. Neither part covers that check.
- **The table layout is mine**, as the plan only gave the table's name. If you change it, change it in both parts before you hand them out.

**One question for you:** how often should Part A's reading run? The plan doesn't say, and "places left" is only as fresh as the last run. Both parts can start without the answer, but setting up a schedule isn't in the 17 minutes and would be a small third part.
