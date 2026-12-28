I've split the plan into two parts, 10 and 7 minutes, that can both go out now. They meet only at the table `today`, so I've fixed its shape and written it into both parts.

---

## Part 1: Today's lane times and classes are kept in the table `today`

**Result:** the table `today` holds today's lane times from the hall's calendar, and today's classes with their free places from the booking system.

**Table `today`, one row per lane time or class:**

| Column | Holds |
|---|---|
| `date` | the day the row is for |
| `kind` | `lane` or `class` |
| `name` | the name of the lane or class |
| `start`, `end` | start and end times |
| `free_places` | a whole number for a class, empty for a lane time |

**Steps:**
1. Read today's lane times from the hall's calendar (2)
2. Read today's classes and their free places from the booking system (3)
3. Create the table `today` as above and keep both in it (3)
4. Tests for what is read and kept (2)

**Minutes:** 10

---

## Part 2: The pool's page shows today's lane times and classes

**Result:** on the pool's page a visitor sees the lane times in the table `today`, and each class in it with "places left" or "full".

**Table `today`, one row per lane time or class** (Part 1 creates and fills it; until then, work and test with sample rows of this shape):

| Column | Holds |
|---|---|
| `date` | the day the row is for |
| `kind` | `lane` or `class` |
| `name` | the name of the lane or class |
| `start`, `end` | start and end times |
| `free_places` | a whole number for a class, empty for a lane time |

**Steps:**
1. Show today's lane times on the page (2)
2. Show today's classes on the page, with "places left" if `free_places` is above 0, otherwise "full" (3)
3. Tests for what the page shows, using sample rows (2)

**Minutes:** 7

---

## For you

- **Order:** neither part has to wait for the other, but put Part 2 live only after Part 1. Then compare the page once with the real calendar and booking system, as neither part's tests cover the two together.
- **Table shape:** the columns are my proposal. If you change them, change them in both parts before handing them out.
- **No slack in Part 1:** it sits exactly at your limit. If you want room, move its tests out as a third part of 2 minutes, to be done after it.
- **Question for you:** how often should the table be refreshed? The plan doesn't say, and free places change during the day, so a single morning reading could show "places left" for a full class. Repeated reading isn't in the 17 minutes, so I'd make it a separate small plan.
