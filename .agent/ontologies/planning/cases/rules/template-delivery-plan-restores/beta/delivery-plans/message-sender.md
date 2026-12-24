---
id: 44711585-80b3-4206-8260-026ccec52ad0
type: DeliveryPlan
title: Nobody else can send messages in the service's name
themes:
  - alerts
state: written
restores: https://example.org/beta/message-sender
kind: critical advisory
upkeep:
  source: https://example.org/advisories/3
  rating: critical, 9.8 out of 10
criteria:
  - id: "#c1"
    text: A message can be sent only by the service itself.
    proofs:
      - kind: test
        shows: The request that the advisory describes, made to the message sender from outside, is refused.
      - kind: reading
        shows: From the list of everything that can send a message, the reader finds nothing outside the service.
        reader: a reviewer who has not worked on the messages
reviews:
  - perspective: Is the exposure gone, by the smallest change that removes it?
    reviewer: a reviewer who has not worked on the messages
    moment: before the pull request is merged
    pull_request: "#A"
agreed:
  at: 2026-12-23T16:40:05Z
  where: the notes of the growers' meeting of 23 December
work_plan_reviews:
  - perspective: Does the work do what its criteria say, and nothing beside it?
    reviewer: a reviewer other than the Implementer
    moment: when the work plan's own proofs pass
    pull_request: "#A"
briefed_by: the delivery lead
checkpoints:
  - tripwire
  - midpoint
stages:
  - [19bf56a4-761e-47bc-b897-f1ef7698466a, 47aa0693-cd2e-4ff0-aaa3-d49992b6e68d]
midpoint: 19bf56a4-761e-47bc-b897-f1ef7698466a
pull_requests:
  - id: "#A"
    repository: beta
    risk: high
    work_plans:
      - 19bf56a4-761e-47bc-b897-f1ef7698466a
      - 47aa0693-cd2e-4ff0-aaa3-d49992b6e68d
edges:
  - kind: ordering
    pull_request: https://example.org/beta/pull/18
    result: the list of everything that can send a message
  - kind: conflict
    plan: 6b7f3d19-b0fd-43c6-8a35-753da01ae174
    result: the file that sends a message, `messages/send.ts`, which both change
---

# Nobody else can send messages in the service's name

The message sender will take requests from the weather service alone. A published advisory, rated critical, says that anybody
who knows its address can send growers a false frost warning, and a grower who has had one false warning stops trusting the
true ones. The older way of sending, which is still open and which nothing uses, is taken out first. Then the sender is moved to
the mended version, and its settings are written under their new names.

## Intent

It closes the way in that the advisory describes, and stops there. Who may ask for a warning, and what a warning says, stay as
they are: those belong to the delivery plan "Warnings by message".

## Who gains

- A grower can trust that a warning came from the service.
- Whoever runs the service no longer has to watch for messages that it did not send.

## Riskiest assumption

That nothing in use still sends by the older way. The first work plan, "Take out the older way of sending", tests it: its proof
is a search for whatever calls it.

## When it stops

- It stops if the mended version cannot send a message to every grower on the list: another sender is then looked for.
- It stops if something that growers rely on turns out to send by the older way.

## Settled here

- Both work plans go in one pull request, because the way in is closed only when both are there.
