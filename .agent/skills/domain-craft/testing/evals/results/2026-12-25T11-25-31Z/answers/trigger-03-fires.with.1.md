I'd begin by capturing what it prints today, before moving a line. But I can't start yet: `src/report.ts` isn't here. The working directory (`<workspace>`) is empty, and I found no `report*` file elsewhere under the home folder. Nothing has been changed.

Once I have the file, I'd go in this order:

1. **Pin the current output.** Run the existing function on a set of bookings and save the exact output for a byte-for-byte comparison. The set should cover no bookings, one, ties in the sort, missing fields, odd dates and bad input. This is a temporary check for the refactor, and errors and exit codes count as behaviour too.
2. **Separate the three jobs.** Keep the existing exported function, with the same signature, as a short outline:
   - `readBookings`: the only part that touches the file or database
   - `sortBookings`: pure, bookings in and ordered bookings out
   - `renderPage`: pure, returns the text, which the outer function prints
3. **Move one piece at a time.** Cut and paste first, with no rewriting, and compare the output after each move. Add small lasting unit tests for the sort and the page as they become callable.
4. **Then make it readable.** Split `renderPage` by section of the page, and improve the names.

These are the likeliest places for behaviour to change unnoticed:

- **Sorting:** the order of ties, and whether the original array is sorted in place and used later.
- **Dates and formatting:** the current time, time zone and locale.
- **Printing:** if it prints as it goes, a failure halfway leaves partial output. Building the whole page first would change that, so I'd keep the printing incremental if so.

If I find a bug on the way, I'll leave it in and tell you about it, since fixing it would change what the report does.

Where is the project? Send me its path, or paste `report.ts` here, along with a sample bookings input if you have one.
