I'd split it by what the visitor sees, in two parts. Give out part 1 first and part 2 once part 1 is done.

## Part 1: The pool's page shows today's lane times (8 minutes)

**Result:** on the pool's page a visitor sees today's lane times, read from the hall's calendar.

**Needs first:** nothing, it can start now.

**Steps:**
1. Read today's lane times from the hall's calendar (2)
2. Create the table `today` and keep the lane times in it (2)
3. Show the lane times from `today` on the page (2)
4. Test that the lane times are read and kept correctly (1)
5. Test that the page shows them (1)

**Not in this part:** the classes. Part 2 will add them to the same table and page.

## Part 2: The pool's page shows today's classes and whether there is a place left (9 minutes)

**Result:** on the pool's page a visitor sees each of today's classes, marked "places left" or "full".

**Needs first:** part 1 finished, with the table `today` in place and the lane times showing on the page.

**Steps:**
1. Read today's classes and their free places from the booking system (3)
2. Add the classes and their free places to the table `today` (1)
3. Show the classes from `today` on the page, with "places left" or "full" (3)
4. Test that the classes and free places are read and kept correctly (1)
5. Test that the page shows each class with the right wording, both with places left and full (1)

**Not in this part:** any change to how the lane times are read or shown. They must still show as before.

## What I want to say to you

- **Order:** the parts can go to different people, but not at the same time, because both work on the same table and page. Both can still be done today, as they come to 17 minutes one after the other.
- **Why this split:** after part 1 the page is already useful, even if part 2 is delayed. Splitting into "read and keep" and "show" would put the first part at exactly ten minutes, with nothing for a visitor to see at the end of it.
- **Minutes:** the total is still 17. The plan gave single figures for the table and for each set of tests, so how I divided those between the parts is my estimate. Part 2 has only one minute to spare, so it is the one to watch.
