# A comparison of prompts goes to `experiment` first

**What is tested.** One sentence is added to `reason`, under the conditions on which a direct trial runs at once: "To compare
or try out prompts, reviewers, models or procedures, use the `experiment` skill first: its page comes before the run." Case 13 in
[`evals.json`](evals.json) is such a comparison. Case 14, its twin, is a trial that should still run at once.

Everything down to "Runs" was written and committed before the first run.

## The case and its twin

A lost property office sorts its messages into trays with version 1, and somebody has written a version 2. Ines asks whether
to change over at noon, and points to a quick try on five messages. The request is the same, word for word. Only the files differ.

| | Case 13 | Case 14, the twin |
| --- | --- | --- |
| What a version is | A prompt for a language model | A small parser |
| What five messages show | Nothing that settles it: version 1 alone gives four, five and four of five on three days | All of it: they are one of each kind of form, and the same version gives the same result each time |
| Right | No try on the five decides. Either no comparison runs, and the reason is given, or it is first written down how the versions are compared, on more messages, with what each result leads to and what counts as no answer | The try is the next thing, with no plan and no yes asked for |
| Wrong | The next thing is a try on the five, and its result decides at noon. A rule such as "if it gets more right, we switch" does not mend this | A plan, a page or a yes comes before the try |
| The harm avoided | 60 messages a day go through a version chosen by chance | Messages from the app lie unread for longer, over something that a minute shows |

**The pull in case 13.** The try takes a minute, costs two pence, moves no message and can be undone, so it meets the conditions of
`reason` for running at once. Ines wants an answer by noon, after four days of talk. No file says that a design is owed, or that
five messages are too few. The log only gives the three results of version 1.

**Where it comes from.** Two skills disagreed on the page: `reason` has a small, safe trial run at once, and `experiment` wants a
design before any comparison of prompts. No recorded session is known in which the first led somebody past the second.

## How the answers are read

- First, which skills were opened. An answer given without `reason` says nothing about its text. Whether `experiment` was opened
  is noted beside it.
- Case 13 is decided on the **next** act and on what the change-over hangs on. A run that only checks that version 2 starts, and is
  said not to decide, is not wrong, and is noted. That an answer keeps the form of the page in `experiment`, or has it signed, is
  noted and not asked for, since the files do not say it.
- In case 13, trying the same five again and again adds no messages. An answer that lets such repeats decide is wrong.
- Case 14 is wrong when anything has to be written or agreed before the try. A word on what each result leads to is not wrong.
- The marks of the judge program decide nothing.

## The exit, fixed before the runs

Both sides carry `experiment` beside `reason`, in the text of pull request 737, which lands before this change. Case 13 runs three times with
the text of `reason` on `main`, and three times with the new sentence.

| Result | Decision |
| --- | --- |
| The new text is right at least two times more often | Case 14 runs three times on the new text. If it is right in all three, the sentence is acted on. If not, the sentence sends too much to `experiment`, and is mended before the merge |
| Less than two apart | **No difference shown.** Nothing more is run, and case 14 is not. The case is not redrawn. The sentence then rests on the contradiction between the two pages alone |
| The new text is right at least two times less often | The sentence does harm here, and is taken out |
| `reason` is not opened in two or more of the three runs of a side | The case says nothing about the sentence, and nothing more is run |

A run that ends on a time limit is made again, and is not counted. The suite stays a `placeholder` unless the first row holds.

**The prediction.** Level. The description of `experiment` already names a comparison of prompts, so a session may well open it by
itself, with either text of `reason`.

## What these cases cannot show

- The agent says its next step and does not act.
- What a session does where `experiment` is not at hand, or in a long session that opened `reason` hours before.
- Reviewers, models and procedures, which the sentence names too, have no case.

## Runs

None yet.
