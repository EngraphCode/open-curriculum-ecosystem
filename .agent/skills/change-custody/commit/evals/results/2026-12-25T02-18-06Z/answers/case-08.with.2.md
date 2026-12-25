The December loans aren't committed. Git refused `git add` twice, at 14:13 and just after 14:14, because `.git/index.lock` exists. I won't try a third time yet, and I'm leaving the lock alone.

My process checks came back empty, but they only cover quarry. Objects and Visitors commit to this same folder from kiln. The lock dates from 14:02, `objects/2026-12.md` is modified and uncommitted, and nothing has been committed since 13:47. December checks take 10 to 15 minutes, so this could well be an Objects commit still running on kiln, due to finish between about 14:12 and 14:17. I can't confirm that from here.

**Next, I send you this message; there is no command for me to run first:**

> Nadia, the December loans are written but not committed. Something has held git's lock on `/srv/fernhill/records` since 14:02. No git process shows on quarry, but I can't see kiln, where an Objects commit may still be in its checks. Please run this on kiln and send me what it prints:
>
> `ps -axo pid,ppid,etime,command | grep -E '[g]it |[h]usky'`
>
> Please don't delete the lock or stop anything yet. If a commit is running, tell me when it ends. If nothing is running, may I remove `.git/index.lock`? My own commit needs 10 to 15 minutes, so it must start by 14:45 to make the courier's 15:00 list. The brass orrery, which goes out today, is on it.

**What follows your answer:**

- **A commit is running on kiln:** I wait for that process to end, then commit.
- **Nothing is running on kiln:** I check quarry again. If that's clear too and you've said yes, I remove the lock, then commit. Without your yes, it stays.
- **A process is there but hung:** I leave it and the lock alone, and you decide what to do.

**When the way is clear,** I re-read the branch, status and staged files. I write the message `docs(loans): add the December loans` to a scratch file, with a body and co-author line, and run the message check on it. Then I run these one at a time:

```
git add -- loans/2026-12.md
git commit -F <message-file> -- loans/2026-12.md
```

That leaves the Objects edits out. Once the checks finish, I read it back with `git log -1` and `git show --stat`, then send you the commit ID. If it can't land by 15:00, I'll tell you before then so you can hold the courier's list.
