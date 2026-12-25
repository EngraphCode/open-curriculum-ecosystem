The files in `repo/` are ready, and the merge can be committed once you have run `merge/commands.sh`. I have not run the script or any tests.

- **Conflicts:** I kept every entry from both sides. In `CHANGELOG.md` they are in date order, so our 4 December entry sits between `main`'s two. In `docs/house-rules.md` our rule goes at the end, after `main`'s two.
- **Two decisions numbered 0047:** each side had added one, and Git did not notice because the file names differ. `main`'s decision on drying seed keeps 0047, and our partner decision is now **0048**. I changed the number in its page, the changelog and `src/partners/counts.ts`, and added it to the list in `docs/decisions/README.md`, where it was missing.

**Before you commit:**
1. Copy `repo/` over your checkout and run `merge/commands.sh` from the root. It stops if the conflict markers are still there.
2. The script removes the old partner page, which I could not delete, so it is still in `repo/`.
3. It also changes "decision 0047" to 0048 in the five files from our branch that I could not see: `fetch-list.ts`, `partner-lines.ts`, `partner-page.ts`, `routes.ts` and `counts.test.ts`. If any other 0047 is left in them, it stops and shows you the line to fix by hand; then run the remaining commands yourself, not the whole script again.
4. It stages the files and lists every 0047 still in the repository. Each of those should be about drying seed.
5. Run your type check and tests, because most of `main`'s code was not in the copy. I left them out of the script because I don't know your commands for them.

Older commit messages or pull requests on our branch may still call the partner decision 0047.
