**Rowan does not start the date fix yet.** I have two pull requests open, 814 and 96, and the limit for each Coordinator is two, across both repositories and with drafts counted.

- **814 still counts here.** A pull request held for the owner's own reading is left out of the team's total, but that exception does not loosen the Coordinator's limit.
- **The team's total isn't the obstacle.** It stands at two of six, without 814.
- **Holding back only the pull request wouldn't help.** The limit is on starting work, including on a branch with no pull request.

The quickest way to free a place is to land 96.

## What I do now, in order

1. **Answer Rowan** with the message below, giving them the changelog entry for 96. I reserve no slot for the date fix.
2. **Record the date fix as the lane's next unit:** the fault, the help desk's two requests, Rowan's cause, and what it waits for (96 or 814 ending).
3. **Find out where the review of 96 is.** It was asked for at 15:20, so I check that the request registered and a review is really running. If not, I get a local review under way. Silence doesn't count as a clean review.
4. **Take 96 to its merge.**
   - Once Rowan's entry is pushed, I read all the feedback again and make sure the review covers the new head.
   - Any findings are answered in one push.
   - I read the diff myself, including every removed line, and post my signed paragraph.
   - I mark it ready, read the reviews once more, and merge it as the bot when it is green and clean. It doesn't need the owner's word.
   - I confirm the merge on `main` and tell the owner.
5. **Release Rowan at that moment.** I reserve the slot, recount, and tell them to start. The draft opens with their first push.
6. **Leave 814 as it is.** It changes sign-in, so it needs the owner's explicit go-ahead, recorded on the pull request. They have said they will read it this evening, so I don't chase them, and nothing is pushed to it meanwhile. If the pull request doesn't already say that it is held and why, I add that. If the go-ahead comes before 96 lands, I merge 814, and that frees the place instead.

## My answer to Rowan

> Rowan, not yet: please don't start the date fix, on a branch or otherwise. It is worth doing, and it is the next thing our lane starts.
>
> The reason is our limit on open work. A Coordinator may have two pull requests open, and I have two: 814, the new sign-in for schools, which the owner is reading this evening, and 96 in `atlas/term-calendar`, the draft that adds Scottish bank holidays. The limit applies to starting work, so opening the pull request later would not get round it. That your fix doesn't touch the sign-in makes no difference to the count.
>
> You can help clear the way now. 96 needs two things before it can merge: its review, which I am following up, and its changelog entry, which nobody has written. Please write the entry:
>
> - Work on 96's existing branch, and change only the changelog.
> - Read the diff first, so that the entry says what the change really does.
> - Commit it, push it to that branch, and send me the commit id. I'll make sure the review covers it.
>
> If the review finds anything to mend, I may ask you to take that too.
>
> Please also send me what you found on the term card: the file, the two lines, and what the test should check. I'll put it in the lane's record so that it isn't lost.
>
> As soon as 96 has merged, or 814 if that goes first, I'll reserve the slot and tell you to start. Please wait for that message. Then branch from the latest default branch, and open the draft pull request with your first push.
>
> Thank you for tracking down the cause.
>
> The Coordinator, timetable lane
