I split it by what the visitor sees, not into "reading" and "showing". Each part then puts something useful on the page by itself.

## Part 1: The pool's page shows today's lane times

**Result:** on the pool's page a visitor sees today's lane times.

**Needs first:** nothing; can start now.

| Step | Minutes |
|---|---|
| 1. Read today's lane times from the hall's calendar | 2 |
| 2. Make the table `today` and keep the lane times in it. Give each row a kind (lane or class), a name, a start, an end and free places (empty for lanes) | 2 |
| 3. Show the lane times on the page | 2 |
| 4. Test that the lane times are read and kept correctly | 1 |
| 5. Test that the page shows them | 1 |
| **Total** | **8** |

## Part 2: The pool's page shows today's classes, and whether there is a place left

**Result:** on the pool's page a visitor sees each of today's classes, with "places left" or "full".

**Needs first:** Part 1 finished, because this part uses its table `today` and adds to the same page.

| Step | Minutes |
|---|---|
| 1. Read today's classes and their free places from the booking system | 3 |
| 2. Keep them in the table `today` as rows of kind "class", leaving the lane rows untouched | 1 |
| 3. Show the classes on the page, with "places left" when there is at least one free place, otherwise "full" | 3 |
| 4. Test that the classes and free places are read and kept correctly | 1 |
| 5. Test that the page shows them, with one class that has places and one that is full | 1 |
| **Total** | **9** |

## For you

- **Handing out:** you can give out both parts today, to different people. Whoever has Part 2 waits until Part 1 is finished.
- **Minutes:** the total is still 17. I divided three of your steps between the parts: the table (2 + 1) and the two test steps (1 + 1 each). Those divisions are my estimate. Part 2 has only one minute to spare, so have its Implementer tell you early if the booking system proves awkward.
- **If you stop after Part 1:** the page is still correct and useful, just without the classes.
