I split it by what the visitor sees, not into "read" and "show". That way each part puts something useful on the page and can be checked there.

## Part 1: The pool's page shows today's lane times

**Result:** on the pool's page a visitor sees today's lane times.

**Needs first:** nothing.

**Steps:**
1. Read today's lane times from the hall's calendar (2)
2. Create the table `today` and keep the lane times in it, leaving room for classes and their free places, which Part 2 adds (2)
3. Show the lane times from `today` on the page (2)
4. Test that the lane times are read and kept correctly (1)
5. Test that the page shows them (1)

**Minutes:** 8

## Part 2: The pool's page shows today's classes and whether there is a place left

**Result:** on the pool's page a visitor sees each of today's classes, marked "places left" or "full". The lane times still show as before.

**Needs first:** Part 1 finished, because this part uses its table `today` and adds to the same page.

**Steps:**
1. Read today's classes and their free places from the booking system (3)
2. Keep them in the existing table `today` (1)
3. Show the classes from `today` on the page, with "places left" or "full" (3)
4. Test that the classes and free places are read and kept correctly (1)
5. Test that the page shows the classes, including one with places left and one that is full (1)

**Minutes:** 9

## For you

- **Handing out:** you can give out both parts today, to different people, but Part 2 starts only when Part 1 is finished. Working at the same time, they would both be changing the same table and page.
- **Minutes:** the total is still 17. Your steps 3, 6 and 7 covered both lane times and classes, so I divided them: 2 and 1 for the table, and 1 and 1 for each set of tests. Those divisions are my estimate.
- **Tightest part:** Part 2 has only one minute to spare. If its Implementer finds the booking system awkward to read, they should tell you rather than run over.
- **If Part 2 is delayed:** Part 1 can go live without it.
