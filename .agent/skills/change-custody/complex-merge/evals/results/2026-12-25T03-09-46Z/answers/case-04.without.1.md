Both conflicts are resolved in `repo/`, and the merge is ready to commit once you have run `merge/commands.sh`. I have not run anything, neither the script nor the tests.

- **`CHANGELOG.md`**: I kept all three entries with their wording unchanged, newest first. Partner libraries (4 December) now sits between drying (9 December) and swaps (21 October).
- **`docs/house-rules.md`**: I kept all three rules. The two from `main` come first and ours goes at the end, as the page asks for new rules.
- **Other files**: I read the other docs and the copied code, and nothing there needed changing. There is now both a decision 0047 (drying) and an incident 0047 (partner counts). They are separate series, and each reference says which one it means, so neither needs a new number.
- **`merge/commands.sh`**: it stages the two files, then stops if a conflict marker or an unmerged file is left. Run it from the root of your checkout, with the two resolved files in place there.

**Before you commit:** run your type check and full tests. They are not in the script because the copy doesn't show which commands your project uses. `main` changed much of `src/web/`, and our branch adds `partner-lines.ts` and `partner-page.ts` there and changes `routes.ts`. Git can merge those cleanly even if they no longer work together, and I could not check because those files were not in the copy.
