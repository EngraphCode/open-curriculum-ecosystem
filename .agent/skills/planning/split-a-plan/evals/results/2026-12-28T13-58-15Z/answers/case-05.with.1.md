I split it into two work plans, one for each thing a visitor can find out. Both can be given out today, to different people, but **B can only start once A is finished**, because A creates the table `today`.

## Work plan A: A visitor sees today's lane times (8 minutes)

**Result:** on the pool's page a visitor sees today's lane times.

**Starts:** at once.

| Step | Minutes |
| --- | --- |
| 1. Read today's lane times from the hall's calendar | 2 |
| 2. Create the table `today` and keep the lane times in it | 2 |
| 3. Show the lane times on the page | 2 |
| 4. Test that the lane times are read and kept | 1 |
| 5. Test that the page shows the lane times | 1 |

**Done when:** the page shows today's lane times as they are in the hall's calendar, and both tests pass.

## Work plan B: A visitor sees which of today's classes still have a place (9 minutes)

**Result:** on the pool's page a visitor sees, for each of today's classes, whether there is a place left.

**Starts:** when A is finished. It adds to A's table and page.

| Step | Minutes |
| --- | --- |
| 1. Read today's classes and their free places from the booking system | 3 |
| 2. Keep the classes and their free places in the table `today` | 1 |
| 3. Show the classes on the page, with "places left" or "full" | 3 |
| 4. Test that the classes and their free places are read and kept | 1 |
| 5. Test that the page shows "places left" or "full" correctly | 1 |

**Done when:** the page shows each of today's classes with "places left" or "full", matching the booking system, and both tests pass.

## What I want to say to you

- **Why I cut it here:** each part is useful to visitors by itself. If B is delayed, the lane times are still on the page. Cutting between reading and showing would have left the first part with nothing a visitor could see.
- **Nothing is lost:** old steps 1 and 4 went to A, and 2 and 5 to B. Steps 3, 6 and 7 covered both subjects, so each part has its own share. The total is still 17 minutes.
- **Check my estimates:** I divided the minutes for steps 3, 6 and 7 myself. I gave A two of step 3's three minutes because it creates the table. The other minutes are yours.
- **B is tight:** it has only one minute to spare. If reading from the booking system takes longer than three minutes, B may go over the limit. Its Implementer should tell you then, and not leave out the tests.

You don't need to decide anything before giving these out. I have not written either plan to a file.
