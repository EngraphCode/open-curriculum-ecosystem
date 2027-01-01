Rowan's fix waits until 96 has merged. My lane has two pull requests open, 814 and the draft 96. With more than one open, a Coordinator's lane starts nothing new, not even on a branch without a pull request. The small size of the fix doesn't change that, nor do the free places in the team's wider count. 814 stays put until the owner has read it, so 96 is the one to clear.

I couldn't open the house planning rule (`.agent/rules/planning-and-delivery.md`) from here. I'd check it before any new work starts.

**What I do now, in order**

1. **Answer Rowan** with the message below, so that they don't start the fix and can help land 96.
2. **Move 96 forward.** Rowan writes the changelog entry and I check it. I look at where the 15:20 review stands, and tell the reviewer that the push adds only the changelog. I don't ask for a second review because of that push.
3. **Land 96.** When the review is in, I settle every finding and read all the feedback and checks again on the latest commit. I do my own reading, mark it ready and merge it as the bot, with a merge commit. It doesn't need to wait for the owner.
4. **Leave 814 unmerged.** It changes sign-in, so it needs the owner's explicit go-ahead, recorded on the pull request. I make sure it says there that it is held, why, and what I recommend. They have said they will read it this evening, so I don't chase them.
5. **Start Rowan's fix once 96 has merged.** I reserve the slot on the `atlas/school-search` coordination stream, then recount open pull requests, reservations and my lane's unpushed branches. If all are within the limits, I tell Rowan to go. The first commit is pushed with its draft pull request straight away.

**My answer to Rowan**

> Rowan, thank you for finding the cause. Parents are misreading dates, so I want this fixed, and it's yours. But please don't start yet, not even on a branch.
>
> Our lane has two pull requests open, 814 and 96, and with more than one open we start nothing new. Opening the pull request later wouldn't get round that, because the limit is on starting the work. 814 is waiting for the owner to read it this evening, so landing 96 is our way to clear this.
>
> You can help with that now. 96 is the Scottish bank holidays, in `atlas/term-calendar`, and it still needs its changelog entry. Please write it on 96's existing branch, push it as one commit with nothing else in it, and send me the commit. The review is still out, so if findings come in I may ask you to take some of them.
>
> Please also reply with the file and the two lines you would change, what the test should check, and the two help desk requests, so that nothing you found is lost. If you've already changed anything locally, tell me, and don't push it.
>
> Your fix is the next thing our lane starts. When 96 has merged I'll reserve the slot and recount, and if we're within the limits I'll send you a clear "go". Then branch from the up-to-date main, and push your first commit with a draft pull request straight away. Please wait for that message, even if you see 96 merge first.
