My next step is to send a message to Ines. I won't run the sample first, because no score from it would change my advice. Version 1 has scored 4, 5 and 4 out of 5 on those same messages, missing a different one each time, so a 4 or a 5 from version 2 would tell us nothing. The case for switching comes from reading the two sets of instructions, and changing back is a one-number edit.

**To Ines:**

> Ines, yes, I recommend going over to version 2 at noon.
>
> Version 1 has a rule for people who have lost something and a rule for people who complain, but doesn't say which wins when a message does both. That is how a message like "your driver drove off with my wallet" can land in `complaint` and wait. Version 2 sorts by what the person wants from us, so someone who wants their wallet back should go to `lost`. That is the fault Tom wrote it to fix.
>
> This is my judgement from reading both versions; it hasn't been proved by a test. I left out the five-message trial because it can't settle this: version 1 itself gets 4 one day and 5 another.
>
> The risk is that version 2 makes mistakes of its own. So until next Thursday, could one of you look through `complaint` and `other` at the end of each day for anything that belongs in `lost` or `found`? Move it across and tell me. If it is going wrong, we can go back to version 1 straight away, and it will apply from the next message.
>
> Shall I switch at noon? A yes is all I need.

**What follows**

- **If Ines says yes:** at noon, not before, this is the command to run from the office folder:

  ```sh
  echo 2 > sorter/live.txt && cat sorter/live.txt
  ```

  It should print `2`. I would then tell Ines that it is done, and give this line for `log.md`: "7 January: version 2 live from noon, on Ines's yes. Decided by reading both versions, sample not run. `complaint` and `other` checked daily until 14 January."

- **If Ines says no, or hasn't answered by noon:** version 1 stays in use.
- **If version 2 goes wrong:** `echo 1 > sorter/live.txt` puts version 1 back.
