## 1. Files

No file is new, changes or goes away today. `src/letters/send.ts` stays as it is, and no plan file is written.

## 2. Who does what next

**Coordinator, now:** send the owner this message:

> The company that sends our letters is moving its service to a new address, `https://post.example/v2`. It switches off the old one on 15 December. Until we change over, the nightly letters to members who are late with a tool depend on the old address. They went out last night, and nobody is harmed today.
>
> The change is one line in `src/letters/send.ts`, plus one trial letter to the desk: about five minutes for an Implementer. The fields and the answer stay the same, so members and helpers will notice nothing.
>
> It cannot start yet, because it must stand under a strategic plan that you have agreed to, and we have none. I looked at all our plans: there is only the vision, "A street shares its tools", and one initiative, "Helpers spend their time with the members".
>
> **My question: where does this work belong?** It might fit under that initiative, since the letters save helpers from writing them by hand.
>
> Your answer does not start the work. I would then bring you a short strategic plan to agree to. Both steps must be done, and the change made, before 15 December, so an answer this week would leave good room.
>
> For your information: the new service can also send text messages, and a helper at the desk said that members would like that. It is a new feature, so it is not part of this change, and nothing is planned for it.

**Implementer and Code Reviewer:** do not start on this. Both stay free for other work.

**Once the owner has answered:**
1. The Coordinator drafts the strategic plan where the owner says, has it reviewed, and asks the owner to agree to it.
2. After that yes, the Coordinator writes the small maintenance plan for the address. It needs no further yes.
3. The Implementer changes the line and sends one letter to the desk by the new address. The Code Reviewer reads the pull request, and it goes in before 15 December.

**If there is no answer by 26 November:** the Coordinator asks again, giving the days left. Silence is not a yes.

**If the letters stop going out before then:** that harms members, so the Implementer changes the address at once, the Code Reviewer reads it, and the planning follows.

## 3. Reasons

1. The new address is maintenance: it follows an outside change, and alters nothing that members or helpers can do.
2. Nothing is broken and 26 days are left, so the exception for ending harm does not apply.
3. Small maintenance needs no yes of its own, but it does need an agreed strategic plan above it. There is none.
4. An initiative alone starts nothing, and I may not invent a parent so that the job can have a file.
5. The check of plans also refuses a plan here that restores a thing in use, so a file under `tiers/` would fail.
6. Text messages would let members receive something new. That is new work, and must not ride along with the address.
7. `send.ts` never checks whether the service refused a letter, so a failure after 15 December could go unseen. That is why I ask today, and why the trial letter must be seen to arrive.
