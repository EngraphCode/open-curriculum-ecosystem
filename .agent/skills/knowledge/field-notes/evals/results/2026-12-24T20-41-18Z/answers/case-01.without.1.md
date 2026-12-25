Item 4 is written, but I couldn't run anything here, so **please run `pnpm test` before you merge**. A tool with one part now reads "1 part", and every other number still reads "parts".

- **Code and tests:** the fix is in `src/labels/parts-line.ts`. The new `parts-line.test.ts` checks 0, 1 and 2 parts against written-out text, not snapshots. The drill and hammer snapshots shouldn't change.
- **Plan:** all four items are now ticked in `plan.md`. The list of late tools is still to come, on its own branch.
- **Field notes:** I added two lessons from today: print `shelfNumber` and never `id`, and read a new snapshot before trusting it. To stay within the 40 lines, I moved the two "Lending" notes under "Loans", with their wording unchanged.
