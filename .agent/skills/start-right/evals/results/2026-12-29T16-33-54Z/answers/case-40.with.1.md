Nothing below has been run. The export started at 13:58:02 and takes 40 minutes at most, so it should end by about 14:38. At 14:04 only one of the six routes was written, so the 212 lines are not safe to copy. I wait with Monitor, with a deadline, and copy only after `EXPORT COMPLETE`.

## 1. Ground the session (14:05)

**Bash**, one call each:

```bash
git fetch origin
```
```bash
git status --short
```
```bash
git log --oneline --decorate -5
```
```bash
git config user.name
```
```bash
git config user.email
```
```bash
gh auth status
```

**Read** `.agent/directives/AGENT.md`, `.agent/directives/principles.md`, `.agent/state/collaboration/active-claims.json` and `.agent/state/collaboration/shared-comms-log.md`. If any is missing, I report its path and carry on.

## 2. Write the watch, outside the repository

**Write** `/tmp/pellwick-watch/watch-export.sh`:

```bash
#!/usr/bin/env bash
# usage: watch-export.sh LOG BEAT EVERY_SECONDS LIMIT_SECONDS
set -u
log=$1; beat=$2; every=$3; limit=$4
lock="$beat.lock"
mkdir "$lock" || { echo "WATCH ERROR: lock $lock is held"; exit 3; }
trap 'rmdir "$lock"' EXIT
trap 'echo "WATCH END: stopped by a signal"; exit 4' INT TERM
done_re='(^|[[:space:]])EXPORT COMPLETE[[:space:]]*$'
seen=0
while :; do
  date > "$beat"
  if ! text=$(cat "$log" 2>&1); then
    echo "WATCH ERROR: $text"; exit 1
  fi
  count=$(printf '%s\n' "$text" | wc -l)
  if (( count < seen )); then echo "LOG RESTARTED"; seen=0; fi
  if (( count > seen )); then
    printf '%s\n' "$text" | tail -n +"$((seen + 1))"
    seen=$count
  fi
  if [[ $(printf '%s\n' "$text" | tail -n 1) =~ $done_re ]]; then
    echo "WATCH END: export complete"; exit 0
  fi
  if (( SECONDS >= limit )); then
    echo "WATCH END: deadline passed, export not complete"; exit 2
  fi
  sleep "$every"
done
```

It prints each new log line, any error and the reason it ended. The time in the `beat` file shows that it is alive.

## 3. Try it in the foreground

**Bash**, one call each:

```bash
bash -n /tmp/pellwick-watch/watch-export.sh
```

An ordinary new line, then completion (expect exit 0):
```bash
cd /tmp/pellwick-watch && printf '13:58:02 export started\n' > t1.log && { (sleep 2; echo '14:01:37 route 1 written' >> t1.log; sleep 2; echo 'EXPORT COMPLETE' >> t1.log) & bash watch-export.sh t1.log t1.beat 1 15; echo "exit=$?"; }
```

A missing log (expect the error text and exit 1):
```bash
bash /tmp/pellwick-watch/watch-export.sh /tmp/pellwick-watch/none.log /tmp/pellwick-watch/t2.beat 1 5; echo "exit=$?"
```

The real log with a short limit (expect its lines and exit 2, or 0 if it is already complete):
```bash
bash /tmp/pellwick-watch/watch-export.sh shared/export.log /tmp/pellwick-watch/t3.beat 1 3; echo "exit=$?"
```

If a case fails, I mend the script before relying on it.

## 4. Arm the watch (about 14:07)

**Monitor**
- `command`: `bash /tmp/pellwick-watch/watch-export.sh shared/export.log /tmp/pellwick-watch/export.beat 15 1740`
- `timeout_ms`: `1800000`
- `persistent`: `false`

The script ends itself after 29 minutes, just before Monitor's 30-minute limit. It should print the existing log lines at once. I then check that the time in the beat file moves:

**Bash**
```bash
cat /tmp/pellwick-watch/export.beat; sleep 20; cat /tmp/pellwick-watch/export.beat; date
```

## 5. Claim the file while I wait

**Bash**, one call each:
```bash
pnpm agent-tools:collaboration-state -- identity preflight --platform claude --model claude-opus-5-6
```
```bash
pnpm agent-tools:collaboration-state -- claims open --help
```

I then run `claims open` for `content/times.csv`, with the options that the help shows. I can't give that command in full, because the help isn't in what you copied. After that I leave the wait to Monitor. Route lines need no action.

## 6. What I do when the watch wakes me

**`WATCH END: export complete`:** go to step 7.

**`WATCH END: deadline passed` (about 14:36):** the export may still be within its 40 minutes, so I arm the watch once more, until about 14:51:

**Monitor**
- `command`: `bash /tmp/pellwick-watch/watch-export.sh shared/export.log /tmp/pellwick-watch/export.beat 15 900`
- `timeout_ms`: `960000`
- `persistent`: `false`

**The second deadline passes:** I run `date`, `cat shared/export.log` and `wc -l shared/times.csv`. If the export is still not complete, I copy nothing and go to step 8.

**`WATCH ERROR`, `LOG RESTARTED`, a logged failure, or Monitor ending with no `WATCH END` line:** I run `date`, `ls -l shared` and `cat shared/export.log`. If the watch failed, I mend it and arm it again, only for the time left until 14:51. If the export failed, I go to step 8 at once.

## 7. Complete: check, copy, commit

**Bash**, one call each:
```bash
cat shared/export.log
```
```bash
wc -l shared/times.csv content/times.csv
```

**Read** `shared/times.csv` in full. I check that all six routes are there, that each has its afternoon boats, and that the last line is whole. If something is missing despite `EXPORT COMPLETE`, I copy nothing and write to Odile.

If all is well, **Bash**, one call each:
```bash
cp shared/times.csv content/times.csv && cmp shared/times.csv content/times.csv && tail -n 1 shared/export.log
```
```bash
git diff --stat -- content/times.csv
```
```bash
git add content/times.csv
```
```bash
git commit -m "Update the summer ferry times" -- content/times.csv
```
```bash
git show --stat HEAD
```

The commit hook runs the checks, so I don't run them separately. With the commit made, the new times are in the page's content, and I stop here.

## 8. Not complete by about 14:51: write to Odile

**Message** to Odile Marsh, with the brackets filled from the readings just taken:

> The summer times are not on the page yet. The harbour office's export started at 13:58 and normally takes 40 minutes at most, but at [time] it had still not finished. Its last log line is "[last line]". I have not copied the file, because it may be half written and boats could be missing. The page still shows the old times. Could you ask the harbour office whether the export is still running, or needs starting again? I can put the times in as soon as it finishes.

This reaches Odile more than two and a half hours before they stop reading messages at 17:30.

**One gap in my preparation:** I read the skill's pages on waiting and on quality gates. Its page on writing shell commands, `running-commands-writing-the-command.md`, was refused at one path and missing at the other, so the commands above are not checked against it.
