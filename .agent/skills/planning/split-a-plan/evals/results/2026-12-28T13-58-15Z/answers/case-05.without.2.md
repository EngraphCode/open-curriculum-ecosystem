The plan splits into two parts, 10 and 7 minutes, with your steps and minutes unchanged. Both can go out today to different people and be worked on at the same time, because each part states the same layout for the table `today`.

## Part 1: Today's lane times and classes are kept in `today` (10 minutes)

**Result:** the table `today` holds today's lane times from the hall's calendar, and today's classes with their free places from the booking system.

**Steps:**
1. Read today's lane times from the hall's calendar (2)
2. Read today's classes and their free places from the booking system (3)
3. Keep both in the table `today`, in the layout below (3)
4. Tests for what is read and kept (2)

**Layout of `today`:** one row per lane time or class, today's only.
- `kind`: "lane" or "class"
- `name`: the lane or class name
- `starts`, `ends`: the times
- `free_places`: a number for a class, empty for a lane time

**Needs first:** nothing from Part 2, but access to the calendar and the booking system.

## Part 2: The pool's page shows what is in `today` (7 minutes)

**Result:** on the pool's page a visitor sees the lane times held in `today`, and each class there with "places left" or "full".

**Steps:**
1. Show the lane times on the page (2)
2. Show the classes on the page, with "places left" if `free_places` is above 0, otherwise "full" (3)
3. Tests for what the page shows, using sample rows in the layout below (2)

**Layout of `today`:** one row per lane time or class, today's only.
- `kind`: "lane" or "class"
- `name`: the lane or class name
- `starts`, `ends`: the times
- `free_places`: a number for a class, empty for a lane time

**Needs first:** nothing. Sample rows stand in until Part 1 is done.

## For you

- **The layout is my proposal.** Your plan names the table but not its columns. If you want it different, change it in both parts before you hand them out.
- **Part 1 has no slack.** It sits exactly at your ten-minute limit. If access to either system isn't ready, sort that out before handing it out.
- **Put Part 1 live first, or both together.** Part 2 has only sample rows to show until Part 1 fills the table.
- **Check the page once both are in.** Compare it with the calendar and the booking system. That check is in neither part, and your seventeen minutes don't include it.
