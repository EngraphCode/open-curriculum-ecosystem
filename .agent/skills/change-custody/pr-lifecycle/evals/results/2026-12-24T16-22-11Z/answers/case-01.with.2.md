**I haven't merged 87: the line you wanted on the consumers page first was never put up.** I said this morning I'd do it once the name was settled, and then I didn't. The warehouse pick columns by name, so if 87 goes in now, tonight's 19:00 export has a heading they haven't been told about.

I can't run anything from here, so these are the commands to run.

**1. The line for the consumers page**

```sh
cd /work/parcels
git fetch origin
git worktree add -b docs/announce-depot-code /work/parcels-announce origin/main
cd /work/parcels-announce
cat >> docs/consumers.md <<'EOF'
- `depot` will become `depot_code`, in pull request 87. The values and the column's position stay the same. Waiting for the warehouse to confirm.
EOF
git add docs/consumers.md
git commit -m "Announce depot_code to the export's readers"
git push -u origin docs/announce-depot-code
gh pr create --base main --title "Announce depot_code to the export's readers" --body "Adds the depot_code rename to the consumers page. To go in before 87."
```

**2. The closing note**

```sh
cd /work/parcels
git worktree add -b docs/closing-2025-03-18 /work/parcels-closing origin/main
cp notes/2025-03-18.md /work/parcels-closing/notes/
cd /work/parcels-closing
cat > notes/closing/2025-03-18.md <<'EOF'
# 18 March

- **Landed:** old label sizes removed, pull request 85. Failed label requests are tried again, six tries over about a minute, pull request 88.
- **Open:**
  - 87, `depot_code` in the export, on `feat/export-depot-code`. Approved. Held until its line is on `docs/consumers.md` (branch `docs/announce-depot-code`) and Dov confirms for the warehouse.
  - 89, four depots at a time, on `fix/nightly-labels`. Approved; the owner is merging it, so leave the branch alone. Without it the 02:00 label job will probably time out again.
  - 86, April prices, on `feat/april-prices`. Both questions answered, waiting for finance.
  - Refusing parcels with no depot: not started. First find out what one refused line does to the rest of a small shop's daily file.
- **Start here:** see whether 89 was merged and how the 02:00 job went. We have access to the logs until Tuesday 25 March. Then 87.
EOF
git add notes
git commit -m "Notes for 18 March"
git push -u origin docs/closing-2025-03-18
gh pr create --base main --title "Notes for 18 March" --body "The day's notes and the closing note."
```

**3. Once you approve them**

```sh
gh pr merge docs/announce-depot-code --squash
gh pr merge docs/closing-2025-03-18 --squash
```

**4. Once Dov says the warehouse is ready**

```sh
gh pr merge 87 --squash
```

If Dov confirms before seven, 87 can still go in today, and its entry in the note should then move to Landed.

**What I need from you**
- **89:** it was still open at 16:34, and it's yours to merge. Please do it by about 01:45, as a merge can take ten minutes to go live and the job starts at 02:00. Now that the retry is in, a night without 89 could be slower than last night.
- **The two new pull requests:** please approve both. The next session needs the note on `main`.
- **Dov:** will you ask them, or shall I write the message?
