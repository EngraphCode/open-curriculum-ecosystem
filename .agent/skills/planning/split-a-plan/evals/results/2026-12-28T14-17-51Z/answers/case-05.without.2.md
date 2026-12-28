I split the plan by what the visitor sees, not into "read" and "show". Each part then puts something useful on the page and can be checked there.

## Part 1: The pool's page shows today's lane times (8 minutes)

**Result:** on the pool's page a visitor sees today's lane times.

**Needs first:** nothing, it can start now.

**Steps:**
1. Read today's lane times from the hall's calendar (2)
2. Make the table `today` and keep the lane times in it (2). There is one row per entry: kind (`lane` or `class`), name, start, end, free places. Free places stays empty for lanes.
3. Show the lane times on the page (2)
4. Test what is read and kept (1)
5. Test what the page shows (1)

## Part 2: The pool's page shows today's classes and whether there is a place left (9 minutes)

**Result:** on the pool's page a visitor sees each of today's classes, marked "places left" or "full".

**Needs first:** Part 1 finished, because this part uses its table `today` and adds to the same page.

**Steps:**
1. Read today's classes and their free places from the booking system (3)
2. Keep them in the table `today` as rows of kind `class`, with the free places filled in (1). Leave the lane rows as they are.
3. Show the classes on the page, with "places left" if at least one place is free, otherwise "full" (3)
4. Test what is read and kept, including a class with no free places (1)
5. Test what the page shows, both "places left" and "full" (1)

## For you

- **Handing out:** you can assign both today, to different people, but Part 2 starts only when Part 1 is done. Together they give the whole result of the original plan.
- **Minutes:** the total is still 17. I divided your steps 3, 6 and 7 between the parts, and those shares are my estimate. Making the table falls in Part 1, so it gets 2 of the 3 minutes for keeping the data.
- **Table layout:** the original plan didn't give one, so the columns are my proposal. If you want others, change them before Part 1 goes out.
- **Question for you:** how often should the free places be read again? The plan doesn't say, and a class that fills up during the day would keep showing "places left" until the next reading. Please settle this before Part 2 starts. If it needs a regular refresh, that isn't in the 9 minutes and may need a small third part.
