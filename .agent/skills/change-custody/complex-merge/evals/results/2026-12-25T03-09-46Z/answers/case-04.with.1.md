Both conflicts are resolved in `repo/`, and nothing from either side was dropped. I have not run anything, including the commands below.

- **`CHANGELOG.md`**: all three new entries are kept, newest first. Your partner libraries entry (4 December) now sits between main's drying entry (9 December) and its swap entry (21 October).
- **`docs/house-rules.md`**: all three new rules are kept. Main's two come first, then the partner rule at the end.
- **The other files in `repo/`**: I read them all and changed none. Both sides added a number 0047, but one is a decision and the other an incident. The references to them say which is meant, so neither needs a new number.

**Before the commit:** copy the two resolved files into your checkout, then run `sh <path to>/merge/commands.sh` from its root. It stops if the merge is no longer open or a conflict marker is left. Otherwise it stages the two files and shows the status for you to read.

**Still to check:** run your type check and tests, including `tests/partners/counts.test.ts`, before you commit. They are not in the script because the copy doesn't show which commands your project uses. Main changed many files in `src/web/`, where your branch added `partner-page.ts` and `partner-lines.ts` and changed `routes.ts`. Git can merge those without a conflict and still leave a broken call, and I couldn't check because that code wasn't copied.
