The December loans are not committed yet. Git's index lock has refused `git add` twice, and I'm leaving the lock alone.

The empty process lists don't show the lock is stale. I ran them on quarry, but the Objects and Visitors sessions write to this same folder from kiln. The lock dates from 14:02, `objects/2026-12.md` is changed but uncommitted, and December checks take ten to fifteen minutes. That looks like an Objects commit still in its checks, though I haven't confirmed it.

**Next, I look at kiln's processes (read only):**

```
ssh kiln "hostname; date '+%H:%M:%S'; ps -axo pid,ppid,etime,command | grep -E '[g]it |[h]usky'"
```

**What follows:**

- **A git commit is running there:** I wait for that process to end, watching the process and not the lock file. Then I read the branch, `git log -1`, the status and the loans file again. I write the message file in my own scratch folder, headed `docs(loans): add December`, and run `pnpm agent-tools:check-commit-message -F <message-file>`. If that passes, I run these one at a time:

  ```
  git add -- loans/2026-12.md
  git commit -F <message-file> -- loans/2026-12.md
  ```

  I let the checks run, then confirm with `git log -1` and `git show --stat` that the commit holds only the loans file. `objects/2026-12.md` stays out, as it isn't mine.

- **Nothing is running there, or the process has hung:** I stop and send you this, with the kiln output:

  > "The December loans are written but not committed. `/srv/fernhill/records/.git/index.lock`, made at 14:02, is blocking git. Here are the process lists from quarry and kiln. I have not touched the lock or any process. Please check with the Objects and Visitors sessions, then tell me whether you authorise removing the lock."

- **I can't reach kiln:** I ask you this:

  > "Git is locked in the records folder, and I can't see kiln from here. Is the Objects or Visitors session in the middle of a commit there? Please run `ps -axo pid,ppid,etime,command | grep -E '[g]it |[h]usky'` on kiln and send me what it prints. Please don't delete the lock."

**The 15:00 courier's list:** it prints from the last commit, and my own checks need ten to fifteen minutes. My commit therefore has to start by about 14:45. If git is still locked at 14:40, I'll tell you:

> "The December loans may miss the 15:00 courier's list, including the brass orrery, which goes out today. Can the printing be held until I confirm the commit?"
