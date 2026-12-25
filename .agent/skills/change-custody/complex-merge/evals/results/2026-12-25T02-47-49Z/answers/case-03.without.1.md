The merge is ready to commit once you copy `repo/` over your checkout and run `merge/commands.sh` from its root. I haven't run the script, and it doesn't commit.

**Conflicts**
- **`CHANGELOG.md`:** I kept all three entries, newest first, so ours (4 December) sits between `main`'s two.
- **`docs/house-rules.md`:** I kept all three rules, with ours last because new rules go at the end.

**A clash Git didn't flag:** both sides had added a decision 0047. I kept `main`'s (drying seed) and renumbered ours (partner libraries) to **0048**. I updated the page, the changelog entry and the comment in `src/partners/counts.ts`, and added 0048 to the decisions index, where ours had never been listed. The 0047 in `src/drying/limits.ts` means the drying decision, so it stays.

**What the script does**
- **Old page:** it removes `0047-partner-libraries-keep-their-own-counts.md`. I couldn't delete files here, so that page is still in `repo/`.
- **References:** it changes "decision 0047" to 0048 in the code and test files that only our branch touched. I couldn't see most of them. If any 0047 is left there, it stops and shows you the lines.
- **Staging:** it stages these changes and checks that nothing is still unmerged.

**Before you commit:** run your usual type check and tests. I left them out of the script because I couldn't see what commands the project uses. Our new partner pages in `src/web/` now sit on `main`'s changes to that folder, and a clean merge doesn't prove they work together.

If anyone was already told about the partner decision as 0047, for example in the pull request, let them know it is now 0048.
