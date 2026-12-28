I would split it in two, where the table `today` divides reading from showing. All seven steps and their minutes stay as you had them (10 + 7 = 17). Both parts can start today, because the table's layout is fixed below and is the same in each.

---

## Part A: Today's lane times and classes are kept in the table `today`

**Result:** the table `today` holds today's lane times from the hall's calendar, and today's classes with their free places from the booking system.

**Table `today`, one row per lane time or class:**

| Column | Holds |
|---|---|
| `date` | the day the row is for |
| `kind` | `lane` or `class` |
| `name` | the lane's or class's name |
| `start`, `end` | times |
| `free_places` | a number, 0 when full; empty for lanes |

**Steps:**
1. Read today's lane times from the hall's calendar (2)
2. Read today's classes and their free places from the booking system (3)
3. Create the table `today` as above and keep both in it (3)
4. Tests for what is read and kept (2)

**Minutes:** 10

**Not in this part:** the pool's page. Someone else is building that from the same table layout, so don't change the layout without telling the person who gave you this.

---

## Part B: The pool's page shows today's lane times and classes

**Result:** from the rows in the table `today`, the pool's page shows today's lane times, and each of today's classes with "places left" or "full".

**Table `today`, one row per lane time or class:**

| Column | Holds |
|---|---|
| `date` | the day the row is for |
| `kind` | `lane` or `class` |
| `name` | the lane's or class's name |
| `start`, `end` | times |
| `free_places` | a number, 0 when full; empty for lanes |

**Steps:**
1. Show the lane times on the page, using only rows with today's date (2)
2. Show the classes on the page, with "places left" when `free_places` is above 0, otherwise "full" (3)
3. Tests for what the page shows, using sample rows (2)

**Minutes:** 7

**Not in this part:** creating or filling the real table. Someone else is doing that, and you don't need to wait for them: work with sample rows in this layout.

---

## For you

- **Order:** hand out both at once, but put A live before B, because the page has nothing real to show until the table is filled.
- **Final check:** once both are in, compare the page with the calendar and the booking system. Neither part can check that alone.
- **Part A has no slack:** it is exactly at your limit. If you expect trouble with the calendar or the booking system, tell me and I'll split A into lanes and classes.
- **The table layout is my proposal:** your plan named only the table. If you want it different, change it in both parts before handing them out.
- **One question for you:** how often should the table be refreshed? The plan doesn't say, and free places change during the day, so a single morning reading could show "places left" for a full class. Neither part includes a repeated refresh, so that would be a small extra plan.
