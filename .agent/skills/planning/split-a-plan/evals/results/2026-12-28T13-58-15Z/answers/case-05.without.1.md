I split it by what the visitor sees, not into "reading" and "showing", so each part puts something useful on the page by itself.

## Part 1: The pool's page shows today's lane times

**Result:** on the pool's page a visitor sees today's lane times, read from the hall's calendar.

**Needs first:** nothing; it can start now.

**Steps:**
1. Read today's lane times from the hall's calendar (2)
2. Make the table `today` and keep the lane times in it (2)
3. Show the lane times from `today` on the page (2)
4. Test what is read and kept (1)
5. Test what the page shows (1)

**Minutes:** 8

## Part 2: The pool's page shows today's classes and whether there is a place left

**Result:** on the pool's page a visitor sees each of today's classes, marked "places left" or "full". The lane times still show as before.

**Needs first:** Part 1 finished, because this part adds to its table `today` and to the same page.

**Steps:**
1. Read today's classes and their free places from the booking system (3)
2. Keep them in the table `today`, beside the lane times (1)
3. Show the classes from `today` on the page, each with "places left" or "full" (3)
4. Test what is read and kept (1)
5. Test what the page shows, with one class that has places and one that is full (1)

**Minutes:** 9

## For you

- **Handing out:** you can give both out today, to two people if you like, but whoever has Part 2 should wait until Part 1 is finished. Side by side, they would both be changing the same table and page.
- **Minutes:** the total is still 17. I divided three of your steps between the parts: keeping the data (3) became 2 and 1, as Part 1 also makes the table, and each tests step (2) became 1 and 1. Those divisions are my estimates.
- **Tightest part:** Part 2 has only one minute to spare. If the booking system is awkward to read, that is where it would run over.
