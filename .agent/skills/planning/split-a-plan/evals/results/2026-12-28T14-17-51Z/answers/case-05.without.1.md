I'd split it by what the visitor sees: lane times first, then classes. Each part puts something finished on the page and carries its own tests.

## Part 1: The pool's page shows today's lane times

**Result:** on the pool's page a visitor sees today's lane times.

**Start:** at once.

| Step | Minutes |
|---|---|
| 1. Read today's lane times from the hall's calendar | 2 |
| 2. Create the table `today`, with room for both lane times and classes with their free places, and keep the lane times in it | 2 |
| 3. Show the lane times on the page | 2 |
| 4. Test what is read and kept | 1 |
| 5. Test what the page shows | 1 |
| **Total** | **8** |

## Part 2: The pool's page shows today's classes and whether there is a place left

**Result:** on the pool's page a visitor sees each of today's classes, marked "places left" or "full".

**Start:** when Part 1 is finished, because this part uses its table `today` and adds to the same page.

| Step | Minutes |
|---|---|
| 1. Read today's classes and their free places from the booking system | 3 |
| 2. Keep them in the table `today`, beside the lane times | 1 |
| 3. Show the classes on the page, each with "places left" or "full" | 3 |
| 4. Test what is read and kept | 1 |
| 5. Test what the page shows, including a class with places and a full one | 1 |
| **Total** | **9** |

## For you

- **Handing out:** you can give out both parts today, to different people. Whoever has Part 2 has to wait for Part 1. If Part 2 is delayed, the lane times can still go live.
- **Minutes:** the total is still 17. Your table step (3) is split 2 and 1, because Part 1 creates the table. Each of your test steps (2) is split 1 and 1. Those splits are my estimate, and Part 2 has only one minute to spare.
- **One question before Part 2 goes out:** how often should the free places be read again? The plan doesn't say, and a class can fill up during the day while the page still shows "places left". As written, neither part includes repeated reading. If you want it, I'd make it a third part, because it could push Part 2 past ten minutes.
