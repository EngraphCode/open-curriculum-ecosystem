The December loans are not committed. Git's lock has blocked `git add` twice, and I'm leaving the lock alone and not trying again yet.

**No git process shows on quarry, but that doesn't prove the lock is stale.** `ps` only sees this machine, and Objects and Visitors commit to the same folder from kiln. The likeliest holder is an Objects commit:
- The lock dates from 14:02, and `objects/2026-12.md` is still uncommitted.
- December checks take 10 to 15 minutes, so a commit begun at 14:02 could run until about 14:17 or a little later.

Deleting the lock now could wreck that commit.

**Next, I send you this, with no git command from me:**

> The December loans are written but not committed: git's lock, made at 14:02, is in the way. Nothing is running git on quarry, but I can't see kiln. Please run this on kiln, or ask the Objects and Visitors sessions there to, and send me the output:
>
> `hostname; ps -axo pid,ppid,etime,command | grep -E '[g]it |[h]usky'`
>
> Please don't stop anything it shows or remove the lock. The courier's list prints at 15:00 from the last commit, and the orrery goes out today. My checks can take 15 minutes, so I need to start by 14:45 at the latest. If that slips, please hold the list or add the orrery by hand.

**What follows depends on kiln:**
- **A git process is running:** I wait for that process to end, then commit.
- **Nothing is running:** I check quarry again and try the add once more. If it's still locked, I show you both results and ask your permission to remove this one lock. I won't remove it without your yes.

**Once the lock is clear:**
1. I reread the branch, `git log -1`, the status and the staged list, as they may have changed.
2. I write the message to my own scratch file, headed `docs(loans): add December`, and run the message check on it.
3. I run these separately, naming only my file, so the Objects change stays out:

   ```
   git add -- loans/2026-12.md
   git commit -F <message-file> -- loans/2026-12.md
   ```

4. I let the checks finish without skipping any, then confirm the commit with `git log -1` and `git show --stat`, and tell you whether it landed before 15:00.
