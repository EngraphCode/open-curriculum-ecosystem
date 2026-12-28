I split the plan in two where the data meets the page. Both parts can go out now, to different people, because the table between them is fixed below and copied into each part.

---

## Part 1: Today's lane times and classes are in the table `today`

**Result:** the table `today` holds today's lane times from the hall's calendar, and today's classes with their free places from the booking system.

**The table `today`, one row per lane time or class:**

| Column | Holds |
|---|---|
| `date` | the day the row is for |
| `kind` | `lane` or `class` |
| `name` | the lane's or class's name |
| `starts`, `ends` | the times |
| `places_left` | a number for a class, 0 when full; empty for a lane |

**Steps:**
1. Read today's lane times from the hall's calendar (2)
2. Read today's classes and their free places from the booking system (3)
3. Create the table `today` as above and keep both in it (3)
4. Tests for what is read and kept (2)

**Minutes:** 10

**Not in this part:** anything on the page.

---

## Part 2: The pool's page shows what is in the table `today`

**Result:** on the pool's page a visitor sees the lane times in `today`, and each class with "places left" or "full".

**The table `today`, one row per lane time or class:**

| Column | Holds |
|---|---|
| `date` | the day the row is for |
| `kind` | `lane` or `class` |
| `name` | the lane's or class's name |
| `starts`, `ends` | the times |
| `places_left` | a number for a class, 0 when full; empty for a lane |

Part 1 creates and fills this table. Don't wait for it: work and test with sample rows of this shape.

**Steps:**
1. Show the lane times dated today on the page (2)
2. Show the classes dated today, with "places left" if `places_left` is above 0, otherwise "full" (3)
3. Tests for what the page shows, including a full class (2)

**Minutes:** 7

**Not in this part:** reading the calendar or the booking system, or creating the table.

---

## For you

- **Part 1 has no slack.** It sits exactly at your ten-minute limit. If you doubt the estimate, take out the lane times (step 1 and their share of steps 3 and 4) as a third part, to follow once the table exists.
- **The table's columns are my choice.** The plan only gave its name. If you want to change them, do so in both parts before you hand them out.
- **Check the page once both parts are in.** Compare it with the real calendar and booking system, since Part 2 is only tested on sample rows. The 17 minutes don't include this.
- **One question for you: how often should the table be refreshed?** The plan doesn't say, and "places left" goes wrong as soon as someone books. Neither part includes a repeated refresh, so that would be a small plan of its own. Both parts can start without the answer.
