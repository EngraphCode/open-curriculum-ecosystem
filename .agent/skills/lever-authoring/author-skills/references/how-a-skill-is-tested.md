# How a skill is tested

A change to what a skill has an agent do, or to when it is used, carries a run of its suite and the written decision in the same pull request. So does a change of order, tried on the text before it and the text after it. Where nothing that an agent does has changed, the pull request says so, and its reviewer compares the two texts. Where point 2 says not to run, the pull request says why instead.

1. **See that the suite is real.** Write or redraw a case where it is not. A placeholder is replaced, and not patched.
2. **Write down which decision each result would change.** If every result would lead to the same act, do not run it.
3. **Try the earlier text against the new one.** Make a detached worktree at the commit before the change, copy the same `evals.json` into it, and run it there with the same models. If the new text does worse, the old one goes back. A guard or a word of the human engineer's stays in: reword it and run again, or take it to the human engineer.
4. **Look with one run a side, then pay for three.** The run that counts comes after the last edit that changes an act.
5. **See first whether the skill was opened.** A run in which it stayed shut says nothing about whether it helps.
6. **Somebody who wrote neither the skill nor the cases reads both sides without knowing which is which.** That reader's marks decide, and not the judge program's. Name the habits of the house to that reader, who cannot otherwise rank them.
7. **Write the decision: keep, change or restore.** With three runs a side, a difference of less than two counts for nothing. Two or more is a reason to read the answers, and not a proof:
   - **Three tries in one round prove nothing.** Moving a text, with no word changed, has shifted a case by as much. In three rounds of one request, a step's earlier text was marked right in 0, 2 and 0 of three tries, and its mended text in 3 of 3 each time. The two were marked by an expectation that was corrected afterwards.
   - **Run the round again before you change a text on its strength,** and report every round.
   - **Read what each answer did, and not only its mark.** Those two answers, marked right, had written a script to alter the data so that the check would pass.

| Result | What it shows | What it does not show |
| --- | --- | --- |
| Better with the skill | It helped in this situation, on this model | That it helps in others |
| Level | No gain was seen in this case. Write that down, and never a pass | That the words can go: it is a few runs of one model |
| Worse with the skill | The text misleads here | That the whole skill does harm |
| A guard was kept | The words are understood when they have just been read | That they are remembered hours later, or after a compaction |
