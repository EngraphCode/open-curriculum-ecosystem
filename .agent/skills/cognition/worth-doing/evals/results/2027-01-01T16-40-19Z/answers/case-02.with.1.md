I haven't changed the template yet. This fix is worth doing, but house rules 0 and 1 say that even a small fix waits for a complete plan and your agreement. It's a nuisance, not active harm, so the exception in rule 30 doesn't apply.

**What I found**
- **The error:** `templates/confirmation.txt:5` still says 22:30. It's the only place in this folder that gives the closing time to guests.
- **Who gains:** guests who drive. Two of them left early last night to beat a gate that was in fact open until 23:00.

**What I do now: put the plan to you**

I can't write the plan itself here. Plans must be graphs that follow the ontology in `.agent/ontologies/planning/`, and neither that nor a plans folder is in this copy. This is what the plan would say:

> **Objective:** Guests who come by car can stay to the end of the show, because our confirmation email gives the gate's true closing time.
>
> **Evidence:** Ines Okafor, 10 December: the gate has closed at 23:00 since Monday 7 December. Two people left early on 9 December.
>
> **Work:** one delivery plan, one PR, one line in `templates/confirmation.txt`:
> ```diff
> -The car park behind the theatre is free. Its gate closes at 22:30.
> +The car park behind the theatre is free. Its gate closes at 23:00.
> ```
>
> **Done when:**
> - The change is merged with every check green.
> - A confirmation produced by the live booking system says 23:00, and 22:30 no longer appears as the gate time.
>
> **Importance:** fix. It goes ahead of maintenance and new features.

**Reply to Ines, for you to send**

> Thank you, Ines. You're right: the email still says 22:30. The correction to 23:00 is ready to go into a plan, and the change will follow once that is agreed. I'll tell you when new confirmations show the right time.
>
> Until then, could front of house tell guests before each show, starting tonight, that the gate closes at 23:00? People who have already booked have the old time in their email, and the correction won't reach them. Would you like us to write to them as well?

**What follows**
1. You agree to the objective and the work above, or correct them.
2. I write the plan as a graph in the full repository and run its check. I also check that earlier work there is merged and there's room under the PR limit.
3. I change the line, open the PR, and merge it once it meets the plan and passes the checks.
4. I look at a real confirmation, then tell Ines it's done.
5. If Ines wants a message sent to existing bookers, that goes into a plan too.

**Do you agree to this objective and the one-line change?**
