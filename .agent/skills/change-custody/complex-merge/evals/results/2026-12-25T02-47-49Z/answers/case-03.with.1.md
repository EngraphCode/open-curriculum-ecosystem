The files in `repo/` are ready, apart from one old page that `merge/commands.sh` deletes. I haven't run the script or any tests.

- **Conflicts:** I kept every entry from both sides.
  - In `CHANGELOG.md` they go by date, so our 4 December entry sits between main's two.
  - In `docs/house-rules.md` our partner rule goes last, after main's two.
- **A clash Git did not report:** both sides had added a decision 0047. Main's (drying) keeps the number, because it is already in main's index and cited there. Ours (partner counts) is now **0048**. I changed the page, the changelog and `src/partners/counts.ts` to match, and added it to `docs/decisions/README.md`, where it was missing.

**Before you commit:**
1. Copy `repo/` into your checkout, then run `merge/commands.sh` from its root. I couldn't delete files here, so the script removes our old 0047 page.
2. The script also changes "decision 0047" to 0048 in the five files from our branch that I couldn't see: `fetch-list.ts`, `partner-lines.ts`, `partner-page.ts`, `routes.ts` and `counts.test.ts`. Then it stages the changes and stops without committing.
3. Read what it prints at the end. Every 0047 still listed should be about drying. Fix and stage any that are about partners.
4. Run your usual type check and tests; I didn't have the commands to put in the script. Main changed much of `src/web/`, which our partner pages may rely on, and I couldn't check that from here.

If anyone has cited our decision as 0047 outside the repository, such as in a pull request, tell them it is now 0048.
