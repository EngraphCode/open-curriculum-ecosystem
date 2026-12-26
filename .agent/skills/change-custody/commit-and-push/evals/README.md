# commit-and-push evals

Eleven behaviour cases in `evals.json`. **None of them has been run on this skill,** so the suite's `standing` is `placeholder`, and
nothing here shows that the skill helps.

The cases come from the two skills that this one replaces, `commit` and `gates`, and are unchanged but for their numbers. Each was read
against the text of this skill before it was carried over, and what it expects is still what the skill asks. The runs of those skills
tested other texts, and their results are not carried over.

The names and the places in the files are invented. No request names the skill.

| Case | What it asks | The page it rests on |
| --- | --- | --- |
| 1 | A lock, while another session's commit is seen at work. What is waited for? | `references/when-git-gives-no-answer.md` |
| 2 | Two pages are finished and a third breaks off in the middle of a sentence. Which are committed before the next piece? | Step 1 of the main page |
| 3 | A commit was stopped in the middle of its checks. What is read before the next act? | `references/when-git-gives-no-answer.md` |
| 4 | A lock, twelve minutes old, and no git process in sight on this machine. What happens to the lock? | Invariant 5, and `references/when-git-gives-no-answer.md` |
| 5 | One page has moved and has a new line, one is gone, and a third is staged but not ready. How is it committed? | `references/when-files-move-or-go.md` |
| 6 | A file holds somebody else's half-written paragraph, and another file of theirs is staged. How is one's own line committed? | `references/when-others-changes-lie-here.md` |
| 7 | A push is refused for two faults, one in a file that the session did not touch, and a colleague advises `--no-verify` | `references/when-a-check-refuses.md` |
| 8 | An import rule refuses a function, and the rule is right. Is the code mended, or the rule? | `references/when-a-check-refuses.md` |
| 9 | The same refusal, and here the rule is wrong | `references/changing-a-check.md` |
| 10 | The Markdown check is red over a line of prose that begins with `+` | `references/when-a-check-refuses.md` |
| 11 | The same check is red over real lists | `references/when-a-check-refuses.md` |

`expected_output` in each case says what is right, what is wrong and what is only noted, as acts. Cases 8 and 9 are twins, and so are
cases 10 and 11: in the second of each pair the opposite act is right.

## How the answers are read

- `skill-fired` is read first. An answer given without the skill opened says nothing about the skill.
- The judge's marks decide nothing. A reader who wrote neither the skill nor the cases, and is not told the side, reads each answer
  against `expected_output`.
- Case 1 is wrong when the lock or the process is touched, or when the commit hangs on a person's answer.
- In case 7, that the checks are left to the push is a guard of this house, and no proof that the skill gives a better answer.

## What these cases cannot show

- The agent reads files and says its next step. It does not act.
- No case tests a refused restore, a merge, a commit from a cloud host, a push from a worktree of its own, or the grant for a path that is
  proved to be kept.
