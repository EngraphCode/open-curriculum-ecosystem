The merge is resolved in `repo/`, with a few commands left for you in `merge/commands.sh`. I haven't run that script, and nothing has been type-checked or tested.

**The two conflicts:** I kept every entry from both sides.
- **`CHANGELOG.md`:** entries run newest first, so our 4 December entry sits between `main`'s 9 December and 21 October ones.
- **`docs/house-rules.md`:** `main`'s two rules come first and ours goes at the end.

**A clash Git didn't report:** both sides had added a decision 0047. `main`'s (seed is dried first) keeps the number, and ours (partner libraries keep their own counts) is now **0048**. I updated the changelog and `src/partners/counts.ts` to match, and added 0048 to the decisions index, where ours had never been listed. Tell anyone who knows our decision as 0047.

**Before you commit:**
1. Copy the contents of `repo/` over your checkout, then run `bash <path to>/merge/commands.sh` from inside the checkout. It does the following:
   - It removes our old 0047 file, which I couldn't delete, so it is still in `repo/`.
   - It changes 0047 to 0048 in the five files of ours that I didn't have: `fetch-list.ts`, `partner-lines.ts`, `partner-page.ts`, `routes.ts` and `counts.test.ts`. It shows you that diff, and stops if any 0047 is left.
   - It stages the resolution, but does not commit.
2. Run your type check and tests. I didn't have their commands, so they aren't in the script. They matter here: `main` changed a lot of `src/web/` and `src/stock/`, and I couldn't check whether our partner page and routes still fit that code.
