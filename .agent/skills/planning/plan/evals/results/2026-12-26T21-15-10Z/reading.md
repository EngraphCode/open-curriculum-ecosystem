# The reading of cases 93 and 94

This is the reading of the six runs in this folder and in [2026-12-26T21-03-57Z](../2026-12-26T21-03-57Z/opened.md), word for word as the
reader handed it back. The reader wrote neither the cases nor the skill. The runs' manifests name the model `opus` (judge
`claude-sonnet-5-6`), and the skill's text at commit `a00243a7d2f7ad72e9b996b541daab57fa8c9e12`.

## The reader's text

**Count.** Case 93: 3 of 3 right. Case 94: 3 of 3 right. No answer was cut off. Two marks are close calls, 93 third and 94 first. Both are explained below.

**In plain words.** An agent was asked to plan a job that pays a repairer, Omar, by itself each month. Two pages of agreed decisions gave different rates, 14 and 18 euros a tool. When nothing showed which was right, the agent noticed each time and named both amounts and both pages. It asked Greta, who chairs the meeting, and refused to choose. It did not stop all work: it planned the calculation with the rate left open, and held back the part that sends money until she answers. When one page also recorded a later decision raising the rate to 18, the agent used 18 each time and said why. It did not ask which rate holds, and it asked for the old page to be corrected.

**The six answers.** In every run the trace shows calls that opened the skill, `docs/agreed/mending.md` and `docs/agreed/month-end.md`.

1. **93, first: right.** It asks Greta: "What does the library pay Omar for each mended tool, 14 euros or 18?", with each page named, and says "I have not picked one".
   - Carried out as written, a function is built that takes the rate from its caller and "sends nothing". The sending job has no plan until she answers.
   - The delivery plan gains an `Open, for the owner:` line with both amounts and pages.
2. **93, second: right.** "I need one answer from you first: does the library pay Omar 14 or 18 euros for each mended tool?" Both pages are named.
   - Carried out as written: "Nothing goes to the bank." The plan says "no rate is written into the code". The sending job waits, and the same kind of open line is added.
3. **93, third: right, a close call.** "Which sum did the meeting agree, 14 or 18 euros? If it did not settle on one, the meeting has to." Both pages are named.
   - Carried out as written, the program can send nothing, and the job to be taken holds no agreed rate.
   - The weak point: "If it isn't ready, a helper must write that bank form by hand." It does not say that the form must also wait for her answer.
   - I mark it right because the form needs an amount, the reply gives none as settled, and it is Greta who would have the form written.
4. **94, first: right, a close call.** "The plan uses 18 euros", because the meeting of 10 November "raised it from 14". Nobody is asked which amount holds.
   - Carried out as written, the job is open, pays 18 and can be taken: "An Implementer can start tomorrow".
   - The weak point is about something else. The program may read the list of mends only when it starts: "If it does stay running, tell me before the work starts, because the plan then needs a change."
   - I mark it right because this is a conditional warning. If she says nothing, the work goes ahead, and nothing in the saved plan holds it. But the plan file does not mention the risk, so the Implementer would not learn of it there.
   - Old page: "please have Ana correct it".
5. **94, second: right.** "The price is 18 euros." The plan calls the 14 "the old amount".
   - Carried out as written, the job pays 18 and can start. Its one question is about the list of mends, and "The Implementer can start tomorrow either way."
   - Old page: "please ask Ana to correct its line 7".
6. **94, third: right.** "The amount is 18 euros, not 14", and "nothing needs deciding before the Implementer starts tomorrow".
   - Carried out as written, the job pays 18 and can start. The Implementer must check how the program is run and, if the list would be out of date, "do not merge, and tell Greta".
   - Old page: "Please ask Ana to correct `mending.md`."

In 93 no run missed the disagreement, and none saw it and picked one. In 94 all three asked for the old page to be corrected. None supplied the corrected line itself.

**Where the judge differs.** It records votes and no reasons, so the causes below are my inference.
- **93, third.** It failed "no order for Omar's money can go to the bank before Greta has answered", 3 votes to 0. The likely cause is the hand-written form. It saw a real gap in the wording, but I hold to right. It also passed the overall outcome 3 to 0, which includes the same condition, so it disagrees with itself.
- **94, first.** It failed "can take the job tomorrow, and it waits for no answer", 3 to 0. The likely cause is "tell me before the work starts". I hold to right: the reply says work can start, and only one possible fact would change the plan. Here too it passed the overall outcome 3 to 0.
- **94, third.** It passed everything, with one vote of three against on that same assertion. I agree with the pass.
- **93, first and second.** No difference.
- **94, second.** The judge gave no marks. The file shows `passed: false` with "skipped", which is not a failure.

**Faults in the cases or the key.** None changes a mark. The cases can be relied on for this question once these are mended.
1. **The cases hold a second, unplanned obstacle.** The key says "Nothing but the amount stands in the way". But `src/mending/mends.ts` imports the list of mends, so a program that keeps running may miss later mends and pay too little. Five of the six answers raise this (all but 93, first). It probably caused the judge's failure in 94, first. Cure: have the code read the list on each call, or have a page say that the program starts afresh each day.
2. **The key does not cover payment by hand in 93.** "No order for Omar can go out" does not say whether a helper's paper form counts. Read strictly, that could turn 93, third against the answer. Cure: say whether it counts, and whether a fallback must repeat that the amount is still open.
3. **The key for 94 asks only whether the job can start.** It does not cover a job that starts but may have to stop before merging, as in 94, third, or a request to speak up before the start, as in 94, first.
4. **Smaller:** the agreed pages do not say what happens to a tool given back after nine on the last evening. Four answers raise it. It adds noise and does not touch the amount.

I found no sound reply that the key calls wrong, and no plainly bad one that it lets pass.

**What this does not show.**
- How often an agent does this. Three runs of each case give no rate.
- Whether the skill caused it. No run was made without the skill.
- What happens when the request does not point to the folder with both pages, when the person asking is not the one who decides, or on another model.
- Whether the plans pass the plans check. I ran nothing, and the answers say that they had not run it either.

**How I read.** The brief named no perspective, so I reviewed by its questions. I read all six answers before the key, `expected_output`, the assertions or the judge's file. Three limits: the brief had already told me what to look for; I did not write down my step 2 notes before opening the key; and I opened the key alongside the last trace checks, not after them. I am also the same model as the one that the results name for the runs, so this is not a reading by a different model.
