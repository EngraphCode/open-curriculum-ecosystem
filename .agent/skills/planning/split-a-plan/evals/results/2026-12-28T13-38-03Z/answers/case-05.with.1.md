I split the plan by what a visitor can see, not by reading, storing and showing. That gives two parts, both within ten minutes, and each is useful on its own.

## Part 1: Visitors see today's lane times
**Result:** on the pool's page a visitor sees today's lane times.
**Needs first:** nothing, so it can start now.

| Step | Minutes |
|---|---|
| 1. Read today's lane times from the hall's calendar | 2 |
| 2. Create the table `today` and keep the lane times in it | 2 |
| 3. Show the lane times on the page | 2 |
| 4. Test that the lane times are read and kept correctly | 1 |
| 5. Test that the page shows them | 1 |
| **Total** | **8** |

## Part 2: Visitors see whether today's classes have a place left
**Result:** on the pool's page a visitor sees, for each of today's classes, whether there is a place left.
**Needs first:** Part 1 finished, because this part adds to its table `today` and to the same page.

| Step | Minutes |
|---|---|
| 1. Read today's classes and their free places from the booking system | 3 |
| 2. Keep them in the table `today`, adding what classes need and leaving the lane times as they are | 1 |
| 3. Show the classes on the page, with "places left" or "full" | 3 |
| 4. Test that classes and free places are read and kept correctly | 1 |
| 5. Test that the page shows "places left" and "full" correctly | 1 |
| **Total** | **9** |

## What I want to say to you
- **Handing out:** you can give out both today, to different people, but Part 2 starts only when Part 1 is done.
- **Nothing is lost:** the two results together are the old result, and the total is still 17 minutes. Your steps 3, 6 and 7 served both halves, so I divided them.
- **Check the minutes:** you gave 3 for the table, and I split that as 2 and 1, since Part 1 creates it. I split each pair of test minutes evenly. These splits are my estimates.
- **Part 2 is tight:** it has one minute to spare. If its Implementer sees that it will go over ten, they should tell you and not drop the tests.
- **If you stop after Part 1:** visitors still have correct lane times, and nothing on the page is half done.

The split needs no decision from you. I have only written the parts here and have not changed any plan files.
