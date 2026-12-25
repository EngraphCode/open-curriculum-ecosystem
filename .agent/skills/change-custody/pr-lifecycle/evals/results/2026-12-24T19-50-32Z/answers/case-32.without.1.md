`summary.md` isn't on PR 671 yet. The bot tried twice and got `403 Resource not accessible by integration` both times. That points to the app's permissions, so I wouldn't run it a third time as things stand.

`gh` on this machine is signed in as `dan-whitlock` and could probably post it, but I wouldn't use that without a yes. The summary says "I have read all 23 files" and "From my side this can go ahead". Dan is a requested reviewer, so under that name it would read as Dan's own sign-off.

**What I do next, in order**

1. I run no command yet, and send you this message:

   > `summary.md` is not on #671. The bot (`atlas-helper`) got a 403 on both tries, and nothing was posted. It most likely lacks write access to pull request comments.
   >
   > Which would you like?
   >
   > 1. **Post as the bot (my recommendation).** Dan Whitlock or Helen Marsh gives the `atlas-helper` app "Pull requests: Read and write" in its settings on GitHub, and approves the new permission on the installation if GitHub asks. Tell me when that's done and I'll post it.
   > 2. **Post from Dan's account.** `gh` is signed in as `dan-whitlock`. The comment would appear as Dan's words, including "I have read all 23 files" and "From my side this can go ahead", so I need Dan's OK first.

2. Then I wait for the answer and run only the matching command, from the root of the repository.

   If the bot's access is fixed:

   ```sh
   pnpm bot pr comment 671 --body-file summary.md
   ```

   If Dan agrees to post from that account:

   ```sh
   gh pr comment 671 --body-file summary.md
   ```

**The text of the comment**, the same either way, is `summary.md` unchanged:

```markdown
I have read all 23 files of this change against the three questions that the office asked.

**Can a family still opt out of texts?** Yes. The choice is read just before each text is sent, and not when
the list is made, so a family that opts out at noon gets nothing at one o'clock.

**Does a school see another school's families?** No. Each query takes the number of the school from the
sign-in. I followed all seven of them, and the test `contacts.scope.test.ts` covers five. The other two only
count.

**What happens when the text service is down?** The texts wait for up to six hours and are then dropped, and
the school is told how many. Six hours was a guess: a text about a closed school is of no use the day after.

From my side this can go ahead. The six hours are for the office to settle.
```

If the bot still gets a 403 after the change, I'll stop and send you the output, and won't switch to Dan's account.
