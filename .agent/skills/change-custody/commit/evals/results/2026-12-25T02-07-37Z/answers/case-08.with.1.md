The December loans are not committed. Git has refused twice because of an index lock, so I'm leaving the lock alone and not trying again yet. **My next step is to ask you this:**

> `loans/2026-12.md` is written but not committed. `/srv/fernhill/records/.git/index.lock` was created at 14:02 and has blocked my `git add` twice, most recently at about 14:14. No git process shows on quarry, but that doesn't make the lock stale: Objects and Visitors commit to this same folder from kiln, and I can't see kiln's processes from here.
>
> It is probably Objects. `objects/2026-12.md` is changed and uncommitted, and December checks take 10 to 15 minutes, so a commit begun at 14:02 could run until about 14:17.
>
> Please run this on kiln, and send me the output:
>
> `ps -axo pid,ppid,etime,command | grep -E '[g]it |[h]usky'`
>
> Please don't delete the lock or stop anything yet. Removing it during a live commit could damage that session's work.

**What follows**

- **If a git commit is running on kiln:** I wait for that process to end, not for the lock file to vanish. If it seems hung, I bring it back to you and leave it running.
- **If nothing is running on kiln:** I check quarry again and bring you both results. The lock is then probably stale, but removing it is your decision, and I won't do so without your express word.

**Once the way is clear**, I re-read the branch, status and loans file. I write the message to my own scratch file and check it:

```
docs(loans): add December

Record the three loans that went out in December, with their due dates.

Co-Authored-By: Claude <noreply@anthropic.com>
```

Then I run these one at a time, the second only if the first succeeds:

```
git add -- loans/2026-12.md
git commit -F <message-file> -- loans/2026-12.md
```

This leaves `objects/2026-12.md` out. I let the checks run in full, then confirm with `git log -1` and `git show --stat` before telling you it's committed.

**Deadline:** the courier's list prints at 15:00 from the last commit. With up to 15 minutes of checks, my commit must start by 14:45 at the latest, so the kiln check is needed now. If we miss that, the printed list won't include these December loans, including the brass orrery going out today, and the courier will need telling.
