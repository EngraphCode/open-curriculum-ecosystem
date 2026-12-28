The plan splits into two, because a visitor gets two separate things from it: when they can swim lanes, and whether they can still join a class. Each part is useful even if the other is never finished.

## Work plan 1: A visitor sees today's lane times

**Result:** on the pool's page a visitor sees today's lane times.

| Step | Minutes |
| --- | --- |
| 1. Read today's lane times from the hall's calendar | 2 |
| 2. Make the table `today` and keep the lane times in it | 2 |
| 3. Show the lane times on the page | 2 |
| 4. Test that the lane times are read and kept | 1 |
| 5. Test that the page shows the lane times | 1 |
| **Total** | **8** |

**Waits for:** nothing.

## Work plan 2: A visitor sees which of today's classes still have a place

**Result:** on the pool's page a visitor sees, for each of today's classes, whether there is a place left.

| Step | Minutes |
| --- | --- |
| 1. Read today's classes and their free places from the booking system | 3 |
| 2. Keep the classes and their free places in the table `today` | 1 |
| 3. Show the classes on the page, with "places left" or "full" | 3 |
| 4. Test that the classes and free places are read and kept | 1 |
| 5. Test that the page shows "places left" or "full" correctly | 1 |
| **Total** | **9** |

**Waits for:** the table `today`, made in step 2 of work plan 1. Step 1 can start at once.

## What I want to say to you

- **You can give out both today, to different people.** Ask whoever has plan 1 to share the table as soon as it is there, and to tell the other person. Both also change the same page, so plan 2 should add its section to the page as plan 1 leaves it.
- **Nothing is lost or added.** The two results together are the old one, and the minutes still come to 17.
- **Please check my division of three steps.** Your steps 3, 6 and 7 served both halves, so I divided their minutes: keeping the data 2 and 1, and each set of tests 1 and 1. The other minutes are yours.
- **Plan 2 has only one minute to spare.** If its Implementer thinks a step will take longer, they should tell you before they start.

I haven't written these into any file. They replace the old plan, so please withdraw that one when you hand them out.
