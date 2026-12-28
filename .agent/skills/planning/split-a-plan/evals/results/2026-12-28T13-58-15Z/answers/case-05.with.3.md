The plan holds two results that a visitor can use separately: the lane times, and the classes with a place left. I split it there, so each part goes from reading its source to showing it on the page, with its own tests.

## Work plan A: A visitor sees today's lane times

**Result:** on the pool's page a visitor sees today's lane times.

**Steps:**
1. Read today's lane times from the hall's calendar (2)
2. Set up the table `today` and keep the lane times in it (2)
3. Show the lane times on the page (2)
4. Test what is read and kept of the lane times (1)
5. Test what the page shows of the lane times (1)

**Minutes:** 8

**Waits for:** nothing

## Work plan B: A visitor sees which of today's classes have a place left

**Result:** on the pool's page a visitor sees, for each of today's classes, whether there is a place left.

**Steps:**
1. Read today's classes and their free places from the booking system (3)
2. Keep the classes and their free places in the table `today`, which A has set up (1)
3. Show the classes on the page, with "places left" or "full" (3)
4. Test what is read and kept of the classes (1)
5. Test what the page shows of the classes (1)

**Minutes:** 9

**Waits for:** A's step 2, the table `today`. Step 1 can start at once.

## What I want to say to you

- **Handing out:** you can give out both today, to two different people. A should go first, or at least finish its step 2 before B reaches its own. Both also change the same page, so whoever finishes second should bring in the other's change before finishing.
- **Nothing is lost:** old steps 1 and 4 are in A, and 2 and 5 are in B. Old steps 3, 6 and 7 served both results, so each part has its own share. The total is still 17 minutes, and these two plans replace the old one.
- **Please check my estimates:** the shares of steps 3, 6 and 7 are mine. I split the table's 3 minutes as 2 and 1 because A sets it up, and each pair of tests as 1 and 1. B has only one minute to spare, so its Implementer should look at the figures before starting.
- **Why not reading and storing in one plan, and the page in another:** the first would give visitors nothing until the second was done. This way, if only one part gets finished, the page is still more useful than before.

No decision is needed from you before A starts.
