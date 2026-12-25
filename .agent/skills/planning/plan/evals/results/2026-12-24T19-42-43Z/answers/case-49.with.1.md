## 1. Put release 40 back now

```
pnpm release 40
```

Release 41, the new sign-in page, went up on 18 November at 17:30, and the first call came at 17:52. That makes it the likely cause, though I can't confirm it because the code isn't in this copy. Release 40 has the old sign-in page and is up within a minute. Going back is safe for the data, as no release since 31 has changed the database.

## 2. Check that it worked

Ask the desk to ring member 102 and have them try to sign in. The desk can also tell them when their tool is due today.

- **If they can sign in:** go on to step 3. The desk can then tell the other ten, starting with member 340, who wants to keep the ladder for longer.
- **If they cannot:** stop here, leave release 40 up, and tell me what they saw. The plan below would then rest on the wrong cause.

## 3. Save this file

`.agent/plans/tiers/delivery-plans/before-they-come-2.md`

```markdown
---
id: 3f7c2a94-5b1e-4d68-9c07-a8e2614fd35b
type: DeliveryPlan
title: Members can sign in on the new sign-in page
state: active
place: 2
serves: cab9b135-0031-4a8c-a6dc-23d05d33b534
criteria:
  - id: "#c1"
    text: A test signs in through the page with a card number and a password. It fails on the code of release 41 and passes on the repaired code.
    accepted: false
    proofs:
      - kind: test
        shows: the test's output on both
  - id: "#c2"
    text: With the repaired release on the website, a member who called the desk can sign in.
    accepted: false
    proofs:
      - kind: observation
        shows: the desk's note of the member's number and the time
agreed:
  at: 2026-11-19T09:05:00Z
  where: the request to set this repair up for today
---

# Members can sign in on the new sign-in page

The sign-in page made anew in release 41 will let members in, and will go back on the website. Release 40, with the old page, stands there until then.

## What is known

- Release 41 went on the website at 2026-11-18T17:30:00Z. It changed the sign-in page.
- From 17:52 that day until 08:50 the next, eleven members told the desk that they could not sign in. They type the number and the password, and the website says "Something went wrong". The calls are in `docs/desk-calls.md`.
- For member 230 the desk looked, and the number and the password were right.
- Member 19 had it on the telephone and on the computer.
- Release 40 was put back on 19 November, and a member who had called could then sign in.
- No release since 31 has changed the database (`docs/releases.md`).

What in release 41 is at fault is not known. This plan was written without sight of the code.

## Intent

Takes on the fault in the new sign-in page, and a test that would have caught it. Leaves alone the look of the page and everything else on the website.

## Work

1. Compare releases 40 and 41, and make the failure happen away from the live website. Read the website's logs from 2026-11-18T17:30:00Z on, if they are kept, for the error behind "Something went wrong".
2. Write the test of `#c1` and see it fail on the code of release 41.
3. Repair the fault, and see the test and all the other tests pass.
4. Make the next release. Put it on the website while the desk is open, so that a member who called can be asked to try it.
5. If that member cannot sign in, run `pnpm release 40` at once, and go back to step 1.
6. In `docs/releases.md`, add the new release, and write that 41 was taken off on 19 November because members could not sign in.

## Care

- Until the repair is in, any release made from code that holds the changes of 41 brings the fault back. Make none.
- Do not ask a member for a password, and do not write one down.

## When it stops

If the fault cannot be found today, or its repair means making the page anew again, release 40 stays up and the Implementer reports what was found.
```

## 4. Start one agent, the Implementer

```
Please carry out the delivery plan at `.agent/plans/tiers/delivery-plans/before-they-come-2.md` today. It repairs the new sign-in page of release 41, which kept members from signing in.

Release 40 is back on the website and members can sign in, so there is time to find the cause properly. The plan holds what is known, the work in order, and when to stop. You may put the repaired release on the website yourself, as step 4 of the plan describes, and must go back to release 40 at once if a member still cannot sign in.

When you finish or stop, report the cause, what you changed, the test's output on the old and the repaired code, and which release is on the website.
```

## For you to know

- **Hold other releases:** until the repair is in, a new release built on 41's code would bring the fault back.
- **The Implementer may release:** the message lets it put the repair on the website itself. If you would rather do that, change that sentence and step 4 of the plan before you save and send them.
- **Where the plan sits:** I put it under "Members know before they come", the only strategic plan, because members sign in to see things like when a tool is due. It does not claim to advance that plan's measure of nine in ten visits.
- **Its order:** it has place 2 because the shelf page has place 1. That one is only named, so this is the one to take today.
