The plan splits into two parts, each useful to a visitor even if the other is never finished. Both fit the ten-minute limit, and you can hand them out today.

---

## Work plan A: A visitor sees today's lane times

**Result:** on the pool's page, a visitor sees today's lane times.

| Step | Minutes |
| --- | --- |
| 1. Read today's lane times from the hall's calendar | 2 |
| 3a. Create the table `today` and keep the lane times in it | 2 |
| 4. Show the lane times on the page | 2 |
| 6a. Tests for the lane times that are read and kept | 1 |
| 7a. Tests for the lane times that the page shows | 1 |
| **Total** | **8** |

**Waits for:** nothing. Do step 3a early and tell whoever has plan B as soon as the table is there.

**Open:** what should the page show if the calendar can't be read?

---

## Work plan B: A visitor sees which of today's classes still have a place

**Result:** on the pool's page, a visitor sees each of today's classes, with "places left" or "full".

| Step | Minutes |
| --- | --- |
| 2. Read today's classes and their free places from the booking system | 3 |
| 3b. Keep the classes and their free places in the table `today` | 1 |
| 5. Show the classes on the page, with "places left" or "full" | 3 |
| 6b. Tests for the classes and places that are read and kept | 1 |
| 7b. Tests for the classes that the page shows, both "places left" and "full" | 1 |
| **Total** | **9** |

**Waits for:** step 3a of plan A, which creates the table. Only step 3b and what builds on it wait. Step 2 can start at once.

**Open:**
- What should the page show if the booking system can't be read?
- How often are the free places read again? They are kept in a table, so the page could say "places left" after a class has filled up.

---

## What I want to say to you

- **Nothing is lost:** the two results together are the old result, and the minutes still add up to 17. Steps 3, 6 and 7 served both parts, so I divided them. How their minutes fall is my estimate.
- **Both parts change the same page:** if two people work at once, each should keep to their own section, and the second to finish merges with the first.
- **Plan B is tight:** it has one minute to spare. If handling the open points adds more than that, it goes over the limit.
- **One question for you:** may the page say "not available just now" when a source can't be read, and may the free places be read again every few minutes? I advise yes to both. The original plan covers neither, so I added no steps for them. Both parts can start before you answer.
