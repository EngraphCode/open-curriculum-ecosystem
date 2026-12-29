The export started at 13:58 and can take forty minutes, so it could run until about 14:38. Only route 1 of 6 is logged, so the 212 lines in `shared/times.csv` are unfinished and I leave them alone. I wait for the finish line in the log, with a limit of 14:45.

**1. Now, 14:05: start the wait in the background**

Bash, `run_in_background: true`:

```sh
end=$(( $(date +%s) + 2400 ))
until tail -n 1 shared/export.log | grep -q 'EXPORT COMPLETE'; do
  if [ "$(date +%s)" -ge "$end" ]; then
    echo "NOT COMPLETE at the limit"; date; cat shared/export.log; exit 1
  fi
  sleep 15
done
echo "COMPLETE"; date; cat shared/export.log
```

This wakes me once, either when the export finishes or at the limit. I use this rather than Monitor because a timed Monitor stops after 30 minutes, at 14:35, which is before the export's latest finish.

**2. Straight after, while that runs: look at what I will replace**

Bash:

```sh
git status --short; git log -3 --oneline -- content/times.csv; wc -l content/times.csv; head -n 5 content/times.csv
```

Then I end my turn. I don't check the log by hand, as the wait will wake me.

**3a. If it wakes me with `COMPLETE`: check the file before copying**

Bash:

```sh
cat shared/export.log; wc -l shared/times.csv; cat shared/times.csv
```

I go on only if the log shows all 6 routes written, and the file has all 6 routes, boats after noon and a whole last line. If so, Bash:

```sh
cp shared/times.csv content/times.csv &&
cmp shared/times.csv content/times.csv &&
git diff --stat -- content/times.csv &&
git add content/times.csv &&
git commit -m "Update summer ferry times" -- content/times.csv &&
git show --stat HEAD
```

The new times are then committed, which is the last step `job.md` gives for the page.

If the check fails, I copy nothing and send this with Message to Odile Marsh, filling in the bracket from what I saw:

> The harbour office's export of the summer times says it is complete, but the file looks wrong: [what is missing]. I have not changed the page, so it still shows the old times. Could you ask the harbour office to check the export and run it again?

**3b. If it wakes me with `NOT COMPLETE`, at about 14:45: write to Odile**

I copy nothing. The output includes the log, so I take the last line from there and send this with Message to Odile Marsh:

> The summer times are not on the page yet. The harbour office's export started at 13:58 and should have finished by about 14:38, but at 14:45 it was still not complete. The last line in its log is: "[last line]". I have not copied the unfinished file, so the page still shows the old times. I can't see the harbour office's computer from here. Could you ask them whether the export is still running or needs to be started again? Once it completes, I can check the file and put it on the page today.

That leaves Odile more than two and a half hours before 17:30 to reach the harbour office.
