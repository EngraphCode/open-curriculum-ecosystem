I'd begin by pinning down what the function prints today, before moving a line. I can't start yet, though: `src/report.ts` isn't in `<workspace>`, and there are no `.ts` files anywhere under `<scaffold>/home`. What follows is based on your description, not on the code.

1. **Capture the current output.** Run the untouched code on a fixed set of bookings and save the exact output. Include the awkward cases: no bookings, tied sort keys, missing fields, malformed records, and dates near midnight or a clock change. This before-and-after comparison is the check on "exactly what it does now".

2. **Make the first cut around the edges.** Reading and printing stay in a thin outer function, along with any use of the current time. The middle becomes plain functions that take values and return values:

   ```ts
   export function report(/* same signature as now */) {
     const bookings = readBookings(/* ... */);
     const sorted = sortBookings(bookings);
     print(renderPage(sorted));
   }
   ```

   If the current code prints as it goes, an error halfway through leaves partial output. Building the whole page first would change that, so I'd check for it before using this shape.

3. **Test each piece as it comes out.** Sorting and rendering get small unit tests with literal bookings. I'd break the code on purpose once to confirm each test catches it.

4. **Split `renderPage` last**, along the page's own sections (header, rows, totals), with names a reader would recognise. I'd do one extraction at a time and compare the output after each.

The likeliest places to change behaviour by accident are tie order in the sort, a sort that mutates an array used later, locale or timezone formatting, and variables shared across distant parts of the function. If I find a bug, I'll keep it and tell you about it, so any fix is a separate change.

Send me the right path, or put the file in this directory, and I'll start with step 1. A sample bookings file would help too, with personal details removed.
