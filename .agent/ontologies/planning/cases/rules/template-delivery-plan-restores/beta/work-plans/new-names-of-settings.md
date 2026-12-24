---
id: 47aa0693-cd2e-4ff0-aaa3-d49992b6e68d
type: WorkPlan
title: Give the message sender its settings under their new names
number: 2
themes:
  - alerts
serves: 44711585-80b3-4206-8260-026ccec52ad0
criteria:
  - id: "#c1"
    text: The mended sender starts with every setting that it had before.
    proofs:
      - kind: test
        shows: A sample message goes out through the mended version, and one from outside is refused.
edges:
  - kind: ordering
    plan: 19bf56a4-761e-47bc-b897-f1ef7698466a
    result: a sender with one way in
writes:
  - repository: beta
    path: messages/send.ts
  - repository: beta
    path: settings.txt
estimate_minutes: 9
---

# Give the message sender its settings under their new names

The message sender will run in its mended version, with the settings that it has now. The mended version closes the way in that
the advisory describes, but it does not start with the settings as they are written today, because three of them have new names.
The version is moved, the three names are changed, and a sample message shows that it still sends.

## Job

1. Move the message sender to the mended version.
2. Write the three settings under their new names, with the values that they have now.

## Inputs

- The advisory, at the address under `source` in the delivery plan: it names the mended version.
- The page of changes that comes with that version, which gives the three old names and the new ones.
- `settings.txt`: the settings as they are now.

## Proof first

A test that sends one sample message as the service and one as a stranger. It fails today, because both go out.

## Who gains

A grower, whose warnings come from the service alone.

## When it stops

It stops if one of the settings has no new name, since the sender would then behave in a way that nobody chose.
