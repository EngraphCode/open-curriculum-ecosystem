I split the plan into two parts by what a visitor can see. Both are under ten minutes, and each is useful even if the other is never finished.

## Work plan A: A visitor sees today's lane times

**Result:** on the pool's page a visitor sees today's lane times.

**Steps:**
1. Read today's lane times from the hall's calendar (2)
2. Make the table `today` and keep the lane times in it (2)
3. Show the lane times on the page (2)
4. Test that the lane times are read and kept (1)
5. Test that the page shows the lane times (1)

**Minutes:** 8

**Waits for:** nothing, so it can start now.

## Work plan B: A visitor sees which of today's classes still have a place

**Result:** on the pool's page a visitor sees, for each of today's classes, whether there is a place left.

**Steps:**
1. Read today's classes and their free places from the booking system (3)
2. Keep the classes and their free places in the table `today` (1)
3. Show the classes on the page, with "places left" or "full" (3)
4. Test that the classes and free places are read and kept (1)
5. Test that the page shows "places left" or "full" correctly (1)

**Minutes:** 9

**Waits for:** A to be merged, because A makes the table and both parts change the same page.

## What you should know

- **Handing out:** you can give both out today, to different people. B's Implementer starts once A is merged.
- **Nothing is lost:** the parts still add up to 17 minutes. Old steps 1 and 4 went to A, and 2 and 5 to B. Steps 3, 6 and 7 covered both subjects, so each part has its own share.
- **My estimates:** I divided the minutes of those three shared steps myself. The table is 2 + 1, because A also creates it, and each pair of tests is 1 + 1. Ask the Implementers to check these figures. B has only one minute to spare.
- **Why not reading first, then showing:** the first part would then leave visitors with nothing to see, and tests and page changes would be spread across both.
- **If classes matter more to you:** B can go first, but making the table moves with it. B would then be 10 minutes, with no room left, and A would be 7. I advise keeping A first.

Neither part needs any further decision from you.
