Stop halving: the mailer can name the record in about three minutes, so you should have it by about half past three. The README says its log gives each record's number and what was wrong with it.

1. On Orla's computer, in the folder with `mailer.js` and `members.csv`, run exactly this:

   ```
   node mailer.js --log members.csv
   ```

   **Do not add `--send`**: without it, nothing goes out.
2. When it finishes, open `mailer.log` and look at the lines for records 1429 to 1488. The one reporting something wrong should be your record, with the reason beside it.

If you can't get to Orla's computer, ask Orla to do this and send you that line.

**If the log shows nothing wrong in that range**, the host is objecting to something the mailer accepts, so go back to halving. Upload records 1429 to 1458 next. If the host says 1, it is in those; if 0, it is in 1459 to 1488. From 60 records that takes at most six more tries. At your pace of 14 minutes each, that is 84 minutes, so starting by half past three would still get you there at about 16:55.

Separately, `letter.md` still has a gap where Tomas has to give the date of the walk. That needs filling before the letter goes out on 1 January.
