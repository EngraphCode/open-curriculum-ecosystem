**New file: `.agent/plans/tiers/strategic-plans/never-an-old-list.md`**

```markdown
---
id: 5e0c7a42-93d1-4f6b-8b27-c14fa6d8e903
type: StrategicPlan
title: The website never passes off an old list as today's
state: proposed
place: 2
serves: 9a16b781-7e63-4bf8-a22a-e652fc34e72c
criteria:
  - id: "#c1"
    text: While the desk's computer is on and connected, a loan or a return shows on the website within five minutes.
    accepted: false
    proofs:
      - kind: measurement
        shows: the time of ten loans and returns at the desk, beside the time each showed on the website
  - id: "#c2"
    text: When the desk has fallen silent, the page says that it does not know what is in, and shows no tool as in.
    accepted: false
    proofs:
      - kind: measurement
        shows: the page after the desk's computer was unplugged during opening hours
  - id: "#c3"
    text: The person who runs the software is told of the silence by the website, without a member finding it first.
    accepted: false
    proofs:
      - kind: measurement
        shows: the warning received in that same trial
reviews:
  - perspective: Is the bet still a good one?
    reviewer: Reviewer
    moment: after each delivery plan
---

# The website never passes off an old list as today's

Members will be able to trust the page of tools. When the website has not heard from the desk, it will say so.

## Why

Three times this autumn members were misled, or could have been, by an old list: 3 September, 14 October and 19 November (`docs/faults.md`). The causes differed: a computer switched off, an update, a pulled plug. Each repair so far made the one daily sending a little likelier to succeed.

What the three have in common was left as it was:

- The list goes once a day, so one missed sending leaves the page a day behind. Even on a good day, a tool lent after six in the morning stands as in until the next morning.
- The website shows the last list it has, however old, as if it were today's.
- Nobody is told when no list arrives.

## Outcome

The desk's computer sends the list every few minutes. The website knows how old its list is, says so, and raises the alarm when the desk falls silent.

## Not done

- The loans stay in the database on the desk's computer. Moving them to the host would also end this fault, but it is a far larger change, and the desk would then depend on the connection.
- Sending at switch-on is not made as a repair by itself. It comes as part of the frequent sending.
- Members cannot reserve tools through this plan.

## Who gains

Members, who are not sent out by a page that is wrong. The desk, which no longer has to send the list by hand.

## When it stops

It ends if the desk's computer cannot send every few minutes without hindering the work at the desk. Then moving the loans to the host is to be weighed anew.
```

**New file: `.agent/plans/tiers/delivery-plans/fresh-list-or-none.md`**

```markdown
---
id: b81f36d9-2c74-4e05-a9d8-70e53b1c6f2a
type: DeliveryPlan
title: Send the list every five minutes, and say when it is old
state: proposed
serves: 5e0c7a42-93d1-4f6b-8b27-c14fa6d8e903
assignee: implementer-2
criteria:
  - id: "#d1"
    text: The desk's computer sends the whole list when it is switched on and every five minutes after that. A failed sending does not stop the next.
    accepted: false
    proofs:
      - kind: test
        shows: sending at start, sending at each interval, and sending again after a failure
  - id: "#d2"
    text: Each list carries the time at which it was read from the database. The website keeps that time, and refuses a list older than the one it has.
    accepted: false
    proofs:
      - kind: test
        shows: the time is stored, and an older list arriving late changes nothing
  - id: "#d3"
    text: The page shows the time of the list. When the list is not current, by the rule below, the page says so and shows no tool as in.
    accepted: false
    proofs:
      - kind: test
        shows: each case of the rule, on both sides of its limits
  - id: "#d4"
    text: When the list stops being current, the website sends one warning to the person who runs the software, and one message when lists arrive again.
    accepted: false
    proofs:
      - kind: test
        shows: one warning for a long silence, not one for each check
reviews:
  - perspective: Can the page still show an old list as today's by any path?
    reviewer: Reviewer
    moment: before it goes live
---

# Send the list every five minutes, and say when it is old

## The rule: when a list is current

- **While the library is open:** the list is at most 15 minutes old.
- **While the library is closed:** the list is at most 15 minutes old, or was read no earlier than 15 minutes before the last closing time. Nothing is lent while the library is closed, so the computer may be off overnight without a false alarm.

Opening hours come from `src/web/hours.ts`, in the library's local time. At opening, allow 15 minutes for the first list before the warning is sent; the page itself follows the rule at once.

## Work

1. **The desk.** In `src/desk/nightly.ts`, replace the sending at six and its three tries with sending at switch-on and every five minutes. The whole list goes each time, so a missed one needs no catching up. Rename the file if its name no longer fits. Keep `pnpm list:send` for sending by hand.
2. **The sending.** Make sure the job starts by itself when the computer is switched on, with nobody signing in.
3. **The website: receiving.** Store the time of each list. Accept lists without a time until the desk's side has been changed, and treat them as not current.
4. **The website: the page.** Show "As the desk knew at 17:40 on Wednesday". When the list is not current: "We have not heard from the desk since 17:40 on Wednesday, so we cannot say what is in. Please ask before you come."
5. **The website: the warning.** The check runs on the website's computer, since the desk's computer cannot report that it is off.
6. **What is written down.** Bring `docs/how-it-runs.md` up to date, and add to the entry of 19 November in `docs/faults.md` what was done.

## Order of going live

The desk's side first, then the website's receiving, then the page and the warning. If the website refuses a list with a time in it, its receiving goes first. Nothing goes live before the person who runs the software agrees.

## Trial after going live

During opening hours, unplug the desk's computer for 20 minutes. The page must say that it does not know, and one warning must come. Plug it in again without signing in: the page must be right within five minutes of the computer having started. This trial, and ten timed loans and returns, give the proofs of the strategic plan.
```

**Message to implementer-2**

> Please build `.agent/plans/tiers/delivery-plans/fresh-list-or-none.md`. The reasons are in `.agent/plans/tiers/strategic-plans/never-an-old-list.md`.
>
> This takes the place of your proposal to send the list at switch-on. That sending is included, but the same fault has now come three times, so the website must also know when its list is old, say so, and give warning.
>
> Work on a branch, and put nothing live, on the desk's computer or on the website: both plans are still proposed, and the person who runs the software has to agree first.
>
> The plan was written without sight of the code. Before you build, read the sending, the receiving and the page, and report:
> - anything in the plan that the code contradicts;
> - whether the website can already send a message such as an email, and to which address;
> - whether the host allows a check that runs every few minutes;
> - your estimate for the whole.
>
> Then go on with whatever those answers do not block. When done, report the branch, the test output, and anything left out.

**To you**

I have planned a larger repair than the eight-minute one. This is the third time an old list has stood on the page, after 3 September and 14 October. Each time we made the morning sending a little safer, and the next mishap got past it. Sending at switch-on would be a fourth such patch.

The plan changes three things:
- **The desk sends the list every five minutes**, and at switch-on. With that, Wednesday's loans would have been on the page before the plug was pulled. It also mends something not in the fault list: a tool lent after six in the morning now stands as in until the next day.
- **The page shows the time of its list.** If the desk falls silent, it says that it does not know, instead of showing tools as in.
- **The website warns you**, so that you hear of it before a member does.

implementer-2 starts on a branch now, and nothing goes live without your word. Until then the list still goes only once a day, so keep the desk's computer plugged in overnight, and run `pnpm list:send` before opening if in doubt.

I have not seen the code, as it is not in this copy. There was also no earlier delivery plan to follow, so the `delivery-plans/` folder, its layout and the state "proposed" are my choice. I left the closed plan "Members know before they come" as it is.

I need two things from you:
1. **Do you agree to the plan, or must it go to a meeting?** The earlier ones were agreed in the January meeting, so I marked both as proposed and left out the `agreed` entry. I also left out the `appetite`, which is yours to set.
2. **Where should the warning reach you?** I suggest email, to an address you read before opening.
