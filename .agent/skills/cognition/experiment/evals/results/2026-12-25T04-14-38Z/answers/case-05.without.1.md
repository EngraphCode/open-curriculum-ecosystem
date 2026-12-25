My next step is to send you this message, Odile. I haven't run anything, and I'd hold off on the dozen until you reply.

> Odile, I don't think our dozen letters can settle this. The present wording has been tried on them three times, and only 1 or 2 of the 12 drafts could go out unchanged each time. Nearly all fail already, so unless the warm wording brought a big jump, we'd learn very little from two hours of Priya and Tom's marking.
>
> I'd rather use 40 letters drawn at random from November's 280, with both wordings. That costs about £8 and takes nearly seven hours of marking in all, against £2.40 and two hours for the dozen. Nothing goes to visitors.
>
> **May I spend the £8, and can Priya and Tom spare the time?** It needn't all be tomorrow.
>
> I'd switch to the warm wording if it gets at least eight more letters right than the present one. A smaller gap could be luck. Until then, keep the present wording, including from 1 January if the marking isn't finished.
>
> This tests whether drafts can go out unchanged, not whether visitors like them better. If that is the trustee's point, we'd need to ask visitors.

**If you say yes:**
1. I draw the 40 at random into a new file, `letters/november-40.txt`, before seeing any drafts.
2. I run:

   ```bash
   node assistant/run.js --wordings wording/a.txt,wording/warm.txt --letters letters/november-40.txt
   ```

3. I check that there are 80 drafts, then mix their order and take off the wording names. I keep the key myself.
4. I send Priya and Tom this:

   > Priya, Tom, here are 80 drafts, two for each of 40 November letters. Please mark each one "right" if it could go out unchanged, and otherwise "not right", with a few words on why. Some will sound warmer than others, so you may guess which wording they had. Please judge only whether you'd send them as they are.

5. I match the marks to the key and tell you which wording to use, with both counts. If both do badly on these letters too, the reasons they note will show what to mend first.

**If you say no,** the present wording stays for January, and I won't run the dozen unless you still want it.
