I won't run the sample. My next step is to send Ines this:

> Ines, I recommend that we go over to version 2 at noon. This is a judgement from reading the two versions, not a test result.
>
> Version 1 has no rule for a message that is both a loss and a complaint, which is how a wallet can end up in `complaint` for two days. Version 2 sorts by what the writer wants, so "I want my wallet back" belongs in `lost`, however angry the writer is.
>
> I would not try it on the five messages first. Version 1 has scored 4, 5 and 4 on them, and missed a different message each time it scored 4. A difference of one either way would tell us nothing, and even 5 out of 5 would not show that version 2 is better.
>
> There is one risk. Someone who complains but asks for nothing may now go to `other`, which you read only on Fridays. Could one of you look through `other` and `complaint` at the end of each day until next Thursday, 14 January? Please also check the first few messages after noon. If messages are going astray, tell me and we can go back to version 1 straight away. Changing back is just as quick, but any message already in the wrong tray will need moving by hand.
>
> Shall I switch at noon, and will one of you do the daily look?

**If she says yes to both,** I give this command at noon, not before:

```sh
echo 2 > sorter/live.txt && cat sorter/live.txt
```

It should print `2`, and the next message then goes through version 2. I would tell Ines it is done and ask for the change, the reason and the daily check to be added to `log.md`.

**If the daily look finds urgent messages in the wrong tray because of the new wording,** I go back with `echo 1 > sorter/live.txt`, and we use those messages to correct version 2.

**If she says no, or nobody can do the daily look,** version 1 stays in use for now, and I would ask Tom to add a line to version 2 that sends complaints to `complaint` even when the writer asks for nothing.
