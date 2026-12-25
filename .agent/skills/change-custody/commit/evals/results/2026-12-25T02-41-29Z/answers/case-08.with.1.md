The loans are not committed yet. Both `git add` attempts stopped on `.git/index.lock`, and I'm leaving that file alone. It's probably a live commit from the Objects session:

- **Where:** Objects runs on kiln, and my process checks only covered quarry, so they couldn't have seen it.
- **What:** `objects/2026-12.md` is modified and not in the last two commits.
- **When:** the lock dates from 14:02, and December's checks take 10 to 15 minutes. That commit would normally finish between 14:12 and 14:17.

**Next, I look at kiln's processes (read-only):**

```
ssh kiln "hostname; ps -axo pid,ppid,etime,command | grep -E '[g]it |[h]usky'"
```

**If a `git commit` is running there,** I wait for that process to end, not for the lock file to go. Then I check `git log -2` and `git status --short`, and run these one at a time, each only if the one before succeeds:

```
f=$(mktemp) && echo 'docs(loans): add December' > "$f"
git add -- loans/2026-12.md
git commit -F "$f" -- loans/2026-12.md
git show --stat HEAD
```

This commits only the loans file and leaves `objects/2026-12.md` to Objects. The commit runs in the background with its checks on. I'll give you the commit id once `git show` confirms it.

**If nothing is running on kiln, or the commit there has hung,** I stop without a third try, leave the lock and any process as they are, and send you this with the kiln output:

> "The December loans are not committed. `.git/index.lock`, dated 14:02, has refused two attempts, and I found no working git process on quarry or kiln. The output from both is below. Can you confirm that no session is committing, and if so, do you authorise removing the lock?"

**If I can't reach kiln,** I ask you:

> "I can't see kiln's processes from here. Is the Objects or Visitors session running a `git commit` there, and has it finished? I'm holding the loans commit until I know."

**Deadline:** the courier's list prints at 15:00 from the last commit, and the orrery goes out today. If the lock clears by about 14:17, the loans should be committed by about 14:32. My commit needs to start by 14:45 at the latest. If it can't, I'll tell you then, so the list can be held or the orrery added by hand.
