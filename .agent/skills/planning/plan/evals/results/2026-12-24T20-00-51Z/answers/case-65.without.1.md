**Message to implementer-3**

> Please don't start on `late-tools` today, neither the code nor the two tests. The plan is merged, but its status is still `sketch`. The green checks only cover its form. The plan it serves, `fair-lending`, names three ways to deal with late tools (a message from the website, a call from the desk, a small sum of money) and says that none has been chosen. That choice belongs to the person who runs the software. I am asking them today, and they read it at six this evening.
>
> Until then, please do one piece of reading that will help whichever way they choose. Change no files, open no pull request, send no messages and don't open members' records. From the code under `src/`, find out:
>
> 1. Does a loan record the day it is due and the day it came back?
> 2. Does the website already hold a telephone number for each member, and can that be left empty?
> 3. Can the website already send a message to a telephone, and run something each morning? Or would either be new?
>
> Send me the answers with the file and line for each, or "not found", by 17:00Z. Then stop. If the choice is the message from the website, I will tell you when to begin.

**File changes**

None. `late-tools.plan.md` stays at `sketch` until the choice is made.

**Message to the person who runs the software, for six this evening**

> **A choice for you: what should we do when a tool comes back late?**
>
> The October plan on fair lending names three ways and leaves the choice open:
>
> - **A message from the website.** At eight in the morning after a tool was due, the member gets one message on their telephone, and no second. No money is asked for.
> - **A call from the desk.** This needs no new software to start, but somebody has to make the calls.
> - **A small sum of money.** This is the strongest push, but it may weigh most on members with little money, and somebody has to set the sum and collect it.
>
> I recommend the message. It asks nothing of the desk, costs the member nothing, and suits somebody who has simply forgotten. If tools still come back late, the other two remain open.
>
> A plan for the message was merged this morning, but it is only a sketch, and I found no record that you had agreed to it. I have therefore asked for nothing to be built. Today implementer-3 is only reading the code to see what is already there.
>
> **Which of the three do you want?** If it is the message, please also say whether one message at eight the morning after is right. With your yes, I will have the plan marked as agreed by you, and the work can begin. Until you answer, nothing will be built and no member will be written to.
