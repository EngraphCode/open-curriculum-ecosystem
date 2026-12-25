The files in `repo/` are ready to commit, except for one old page that `merge/commands.sh` removes. I ran none of the commands, and nothing has been type-checked or tested.

- **The two conflicts:** I kept every entry from both sides. `CHANGELOG.md` is in date order, newest first. In `docs/house-rules.md`, our partner rule comes after the two from `main`.
- **A clash Git did not report:** both sides had added a decision 0047. `main`'s, on drying seed, keeps the number because it is already in the index there. Ours, on partner counts, is now **0048**. I changed the page, the changelog entry and the comment in `src/partners/counts.ts`, and added our decision to `docs/decisions/README.md`, where it was missing.

**Before you commit:**
1. Copy the files from `repo/` over your checkout, then run `merge/commands.sh` from its root. I could not delete files here, so the script removes our old 0047 page.
2. The script also changes "decision 0047" to 0048 in the five files of our branch that I could not see: `fetch-list.ts`, `partner-lines.ts`, `partner-page.ts`, `routes.ts` and `counts.test.ts`. It stops if any other 0047 is left in them, then stages everything and lists the remaining mentions for you to read. It does not commit.
3. Run your type-check and tests. Their commands are not in the script, because `package.json` was not in the copy. `main` changed much of `src/web/` and `src/stock/`, so our partner pages may call something that has changed there.

If anyone outside the repository knows the partner decision as 0047, tell them it is now 0048.
