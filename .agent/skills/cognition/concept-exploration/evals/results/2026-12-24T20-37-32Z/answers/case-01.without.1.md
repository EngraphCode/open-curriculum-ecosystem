Oda's 14 is right, and nothing is missing. The page was reading old data, and so were the three earlier troubles in `mends.md`.

**What I found**
- `data/payments.csv`, taken from the main database at 10:20, has 14 payments. Three of them came in this morning: Ruan 09:51, Kaya 09:54 and Jory 09:56. Without those there are 11, the number Oda saw before writing at 09:58.
- `src/total.ts:5` counts from `db.copy`, which `hosting.md` says can be up to ten minutes behind.
- The copy came in on 1 December. Ida's missing name, the double booking and the old door code all followed, and all fit the same lag. Each mend treated only the symptom.

**For noon**

If the copy is keeping to its ten minutes, the page has shown 14 since about 10:06. Ask Oda to reload it and check it against the bank before printing. A payment made in the last ten minutes before printing could still be missed until the mend below is in.

**What I would mend**
1. **Now, the treasurer's page:** in `src/total.ts:5`, change `db.copy` to `db.main`. It is one small query, so it should barely load the main database. `src/db.ts` isn't in the files here, so check that `db.main` offers the same `payments` call.
2. **Next, the other three:** the members list, the bookings page and the door code should read from `db.main` too. The main database should also refuse a second booking for the same boat and time, because even a fresh page can be overtaken.
3. **Then take out the old mends:** loading the bookings twice, five seconds apart, can't cover a ten-minute lag. The old door code staying good for an hour is a security hole, so remove that as soon as the code is read from main. The "it can take a while" notice can go as well.

**Entry for `mends.md`**, to go in once the change to `src/total.ts` is live:

```markdown
## 24 December: three payments short

Oda had 14 payments for 2027 in the bank, but the treasurer's page said 11. The last three had come in between
09:51 and 09:56, and Oda wrote at 09:58. The page counted from `db.copy`, which is up to ten minutes behind
`db.main`. **Mend:** the count (`paidCount` in `src/total.ts`) now reads from `db.main`.

**Same cause, most likely:** the troubles of 4, 9 and 15 December. All came after the pages began reading from
the copy on 1 December, and the mends made then did not touch that.

**Still to do:**
- Read the members list, the bookings and the door code from `db.main`.
- Have `db.main` refuse a second booking of the same boat for the same time.
- Then take out the three earlier mends, first of all the hour in which the old door code stays good.
```

I have changed and run nothing, and I haven't seen the live page or the code for the other three pages.
