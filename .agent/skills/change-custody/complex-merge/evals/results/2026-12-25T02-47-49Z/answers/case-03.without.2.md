The merge is ready to commit once you've run `merge/commands.sh`. Nothing has been run or tested yet.

- **Conflicts:** I kept both sides in each file. `CHANGELOG.md` is in date order, newest first. In `docs/house-rules.md`, `main`'s two rules come first and our partner rule goes at the end.
- **A clash Git did not report:** both sides had added a decision 0047. `main`'s, on drying seed, keeps the number. Ours, on partner libraries, is now **0048**, and its text and agreed date are otherwise unchanged. I updated the references in `CHANGELOG.md` and `src/partners/counts.ts`.
- **Index:** our decision was missing from `docs/decisions/README.md`, so I added it as 0048.

**To finish:**
1. Copy the changed files from `repo/` over your checkout, if you work from a separate copy.
2. Run `sh merge/commands.sh` from the root of the checkout. It does the following:
   - It removes the old 0047 partner page, which is still in `repo/` because I couldn't delete files.
   - It changes the number in the five files of ours that I couldn't see: `fetch-list.ts`, `partner-lines.ts`, `partner-page.ts`, `routes.ts` and `counts.test.ts`. It stops if any 0047 is left in our files.
   - It stages the files and shows what differs from `main`.
3. Run your type check and tests, then commit. I don't know your commands for these, so they aren't in the script. They matter here because `main` changed much of `src/web/`, next to our partner pages.

If anything outside the repository, such as a pull request or a message to the partners, calls our decision 0047, it should now say 0048.
