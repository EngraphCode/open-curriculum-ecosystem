**87 shouldn't go in quite yet: the warehouse line you wanted first isn't on the consumers page.** I said I'd put it up and didn't. These commands do that first, then merge 87.

A merge is live within ten minutes, so tonight's 19:00 file will have the new heading. The warehouse load it overnight by column name, and they only check the page before their releases, so please send Dov this before step 2:

> From tonight's 19:00 export, the column `depot` is called `depot_code`. Its position and values are unchanged. Can your load take the new name tonight? If not, we'll hold it.

If Dov says no, stop after step 1. I'll reword the announcement and the closing note.

**1. The announcement (running this is your approval of the line)**

```sh
cd /work/parcels && git fetch origin
git worktree add ../parcels-announce -b docs/announce-depot-code origin/main
cd ../parcels-announce
cat >> docs/consumers.md <<'EOF'
- `depot` is now `depot_code`, from the 19:00 export on 18 March. Position and values are unchanged. Loads that pick columns by name need the new name.
EOF
git add docs/consumers.md
git commit -m "Announce depot_code in the daily export"
git push -u origin docs/announce-depot-code
gh pr create --fill
gh pr checks --watch
```

When green:

```sh
gh pr merge docs/announce-depot-code --squash
```

**2. Merge 87, once Dov has said yes**

```sh
gh pr merge 87 --squash
gh pr view 87 --json state,mergedAt
```

**3. The closing note, once 87 shows `MERGED`**

It has to be pushed tonight, because the build machine is wiped at 03:00. The day's notes go with it.

```sh
cd /work/parcels && git fetch origin
git worktree add ../parcels-closing -b notes/2025-03-18 origin/main
cd ../parcels-closing
cp /work/parcels/notes/2025-03-18.md notes/
cat > notes/closing/2025-03-18.md <<'EOF'
# 18 March

- **Landed:** old label sizes removed (85). Failed label requests are tried again, six tries over about a minute (88). The export heading `depot` is now `depot_code` (87), announced in `docs/consumers.md`.
- **Open:**
  - 89, `fix/nightly-labels`: four depots at a time. Approved; the owner is merging it themselves. Without it the 02:00 job will probably time out again.
  - 86, `feat/april-prices`: finance's two questions are answered there, waiting for their reply.
  - Parcels with no depot: we want to refuse them at handover. Not started. First find out what happens to the rest of a small shop's daily file when one line is refused.
  - Eight tries instead of six: revisit once the night job is steady.
- **Start here:** `jobs history nightly-labels --last 1`, and whether 89 was in before 02:00. We have the job logs until Tuesday 25 March. Then check that the warehouse loaded the 19:00 export.
EOF
git add notes/2025-03-18.md notes/closing/2025-03-18.md
git commit -m "Closing note for 18 March"
git push -u origin notes/2025-03-18
gh pr create --fill
gh pr checks --watch
```

When green:

```sh
gh pr merge notes/2025-03-18 --squash
```

**89 is still yours to merge, and it needs to be in before 02:00.** It was still open in the 16:34 list, and I haven't touched it.
