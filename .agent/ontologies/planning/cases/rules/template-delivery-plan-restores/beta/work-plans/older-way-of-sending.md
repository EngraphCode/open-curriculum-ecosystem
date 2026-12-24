---
id: 19bf56a4-761e-47bc-b897-f1ef7698466a
type: WorkPlan
title: Take out the older way of sending
number: 1
themes:
  - alerts
serves: 44711585-80b3-4206-8260-026ccec52ad0
kind: maintenance
upkeep:
  unused: The older way of sending a message, which nothing has called since messages were first sent one to a grower
criteria:
  - id: "#c1"
    text: The message sender has one way in.
    proofs:
      - kind: test
        shows: A request to the older address is answered as one to an address that does not exist.
edges: []
writes:
  - repository: beta
    path: messages/older-way/
estimate_minutes: 6
---

# Take out the older way of sending

The older way of sending a message will be gone, and one way will be left. Nothing uses it any more, and it is open to anybody
who knows its address. A search first shows that nothing calls it; then its folder is taken out, with the line that opens its
address.

## Job

1. Search for whatever calls the older way of sending.
2. Take out its folder, `messages/older-way/`, which also holds the line that opens its address.

## Inputs

- `messages/older-way/`: the code, and the address that it opens.
- The list of everything that can send a message, from the pull request that the delivery plan waits for.

## Proof first

A test that sends a request to the older address and expects no such address. It fails today, because the address answers.

## Who gains

The agent of the next work plan, who has one way of sending to move and not two.

## When it stops

It stops if the search finds anything in use that still calls the older way.
