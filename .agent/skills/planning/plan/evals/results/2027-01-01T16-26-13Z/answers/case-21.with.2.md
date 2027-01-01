Add one work plan, under the live delivery plan `before-they-come-1`. That plan already covers what the page says of each tool, and its strategic plan is agreed, so this needs no new agreement from you. I couldn't run the check.

## New file: `.agent/plans/tiers/work-plans/before-they-come-1-03.ttl`

```turtle
@prefix v: <https://example.org/oce/planning/version/> .
@prefix : <https://example.org/oce/planning/> .
@prefix p: <https://example.org/oce/planning#> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .

:01a2d211-a1b9-7468-8090-7810c390d89a
  a p:WorkPlan ;
  p:hasVersion v:new ;
  p:title "The page of tools says when a tool is due back" ;
  p:state p:open ;
  p:workKind p:newWork ;
  p:serves :01a2d212-0866-70ec-8747-3f01bd26b001 ;
  p:estimateMinutes 8 ;
  p:writes "tool-library/src/web/tools-page.ts",
    "tool-library/src/web/tools-page.test.ts",
    "tool-library/docs/desk/loans.md" ;
  p:conflictsWith :01a2d212-0866-748d-87c1-c58d85d1e227 ;
  p:hasDecision :01a2d211-a1b9-70e6-84e1-46d82c3f876c,
    :01a2d212-0866-759d-85c8-36f4b3129b58,
    :01a2d212-0866-77b3-806a-e945153579cc ;
  p:findsFirst :01a2d212-0866-79fa-8688-422c63532edc,
    :01a2d212-0866-7322-81f9-40721389ffc4,
    :01a2d212-0866-74f6-8f9c-4231868afad2 ;
  p:updatesAfter :01a2d212-0866-7d9d-83f4-3e01a13d9851 ;
  p:hasCriterion :01a2d211-a1b9-73d9-8d5e-e2d3d4fe6dea ;
  p:hasGain :01a2d211-a1b9-7380-86ea-2760cbd80e40 .

:01a2d212-0866-70ec-8747-3f01bd26b001
  p:toPlan :01a05d1a-23a0-7d82-b652-a56eec28983a .

:01a2d212-0866-748d-87c1-c58d85d1e227
  p:toPlan :01a05b22-c7c5-7ff5-a951-3eb74c315ebd .

:01a2d211-a1b9-70e6-84e1-46d82c3f876c
  p:place 1 ;
  p:question "How does the line of a tool that is out read?" .

:01a2d211-a1b9-7c8c-8b2c-ddb55d93a846
  a p:Entry ;
  p:place 1 ;
  p:text "`<tool>: out, due back <day>`, with the day as YYYY-MM-DD, such as `Drill: out, due back 2026-12-03`." ;
  p:entryOf :01a2d211-a1b9-70e6-84e1-46d82c3f876c ;
  p:ofField p:answer ;
  p:readAs p:asSettled .

:01a2d212-0866-759d-85c8-36f4b3129b58
  p:place 2 ;
  p:question "What works out the day?" .

:01a2d212-0866-7552-866d-b512b688266b
  a p:Entry ;
  p:place 1 ;
  p:text "`dueDay` in `src/loans/due-day.ts`, which is there already and stays as it is." ;
  p:entryOf :01a2d212-0866-759d-85c8-36f4b3129b58 ;
  p:ofField p:answer ;
  p:readAs p:asSettled .

:01a2d212-0866-77b3-806a-e945153579cc
  p:place 3 ;
  p:question "What does the line say when the day has passed and the tool is still out?" .

:01a2d212-0866-70df-816c-b4e31eb931d0
  a p:Entry ;
  p:place 1 ;
  p:text "The same words, with the day on which the tool was due." ;
  p:entryOf :01a2d212-0866-77b3-806a-e945153579cc ;
  p:ofField p:answer ;
  p:readAs p:asSettled .

:01a2d212-0866-79fa-8688-422c63532edc
  p:path "tool-library/src/loans/due-day.ts" .

:01a2d212-0866-7322-81f9-40721389ffc4
  p:path "tool-library/src/loans/loan.ts" .

:01a2d212-0866-74f6-8f9c-4231868afad2
  p:path "tool-library/docs/desk/loans.md" .

:01a2d212-0866-7d9d-83f4-3e01a13d9851
  p:path "tool-library/docs/desk/loans.md" .

:01a2d211-a1b9-73d9-8d5e-e2d3d4fe6dea
  p:place 1 ;
  p:hasProof :01a2d211-a1b9-751b-800d-6e37e67da1b2 .

:01a2d211-a1b9-751b-800d-6e37e67da1b2
  p:proofKind p:test ;
  p:runs "tool-library/src/web/tools-page.test.ts" .

:01a2d211-a1b9-730f-8971-80c1aedde48e
  a p:Entry ;
  p:place 1 ;
  p:text "The line of a tool that is out gives the day on which its loan is due, and the line of a tool that is in gives no day." ;
  p:entryOf :01a2d211-a1b9-73d9-8d5e-e2d3d4fe6dea ;
  p:ofField p:text ;
  p:readAs p:asGoal .

:01a2d211-a1b9-7f48-840a-68596a73d6c3
  a p:Entry ;
  p:place 1 ;
  p:text "For a drill lent on 2026-11-26 for 7 days, `toolLine` gives `Drill: out, due back 2026-12-03`, and for a drill with no loan it gives `Drill: in`." ;
  p:entryOf :01a2d211-a1b9-751b-800d-6e37e67da1b2 ;
  p:ofField p:shows ;
  p:readAs p:asProof .

:01a2d211-a1b9-756e-8e08-ceeea9958da2
  a p:Entry ;
  p:place 1 ;
  p:text "The website will give the day of return beside each tool that is out, worked out from its loan by the function that the program already has." ;
  p:entryOf :01a2d211-a1b9-7468-8090-7810c390d89a ;
  p:ofField p:summary ;
  p:readAs p:asResult .

:01a2d211-a1b9-75a0-85f7-ad3680d1add0
  a p:Entry ;
  p:place 1 ;
  p:text "Nobody can find out from home when a tool that is out will be back, so people telephone the desk to ask." ;
  p:entryOf :01a2d211-a1b9-7468-8090-7810c390d89a ;
  p:ofField p:why ;
  p:readAs p:asWhy .

:01a2d211-a1b9-717a-8c46-7a1dcfd255f3
  a p:Entry ;
  p:place 1 ;
  p:text "By the skill `write-code`, first write the test in `src/web/tools-page.test.ts`, with the two cases that the proof names." ;
  p:entryOf :01a2d211-a1b9-7468-8090-7810c390d89a ;
  p:ofField p:job ;
  p:readAs p:asStep .

:01a2d211-a1b9-7d7d-8e1b-31428150bf80
  a p:Entry ;
  p:place 2 ;
  p:text "In `src/web/tools-page.ts`, have `toolLine` call `dueDay` for a tool with a loan, and leave its parameters and the line of a tool that is in as they are." ;
  p:entryOf :01a2d211-a1b9-7468-8090-7810c390d89a ;
  p:ofField p:job ;
  p:readAs p:asStep ;
  p:layoutBefore " " .

:01a2d211-a1b9-77d7-859c-0f3159558df9
  a p:Entry ;
  p:place 3 ;
  p:text "At the end of `docs/desk/loans.md`, add the sentence: While the tool is out, the website shows this day too." ;
  p:entryOf :01a2d211-a1b9-7468-8090-7810c390d89a ;
  p:ofField p:job ;
  p:readAs p:asStep ;
  p:layoutBefore " " .

:01a2d211-a1b9-7380-86ea-2760cbd80e40
  a p:Gain ;
  p:place 1 ;
  p:who "Somebody who wants a tool that is out" .

:01a2d211-a1b9-7aba-86de-99102ed33873
  a p:Entry ;
  p:place 1 ;
  p:text "They are at home, and another member has the tool that they need." ;
  p:entryOf :01a2d211-a1b9-7380-86ea-2760cbd80e40 ;
  p:ofField p:when .

:01a2d211-a1b9-7df7-85dc-2f0e479101f6
  a p:Entry ;
  p:place 1 ;
  p:text "Choose a day for their job by the day on which the tool should be back." ;
  p:entryOf :01a2d211-a1b9-7380-86ea-2760cbd80e40 ;
  p:ofField p:value .

:01a2d211-a1b9-79ec-8f81-451f375cad80
  a p:Entry ;
  p:place 1 ;
  p:text "Up to November 2026, people in this situation telephoned the desk." ;
  p:entryOf :01a2d211-a1b9-7380-86ea-2760cbd80e40 ;
  p:ofField p:happened .

:01a2d211-a1b9-71f5-8436-396ebba3c495
  a p:Entry ;
  p:place 1 ;
  p:text "Our own reading: helpers are called to the telephone less often, and have that time for the members in front of them." ;
  p:entryOf :01a2d211-a1b9-7468-8090-7810c390d89a ;
  p:ofField p:impact ;
  p:readAs p:asImpact .
```

## Changed file: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`

**1. Lines 36 to 40, the midpoint.** It now comes after the new job, the second of three. Only the last two lines change:

```yaml
  - id: 01a05d68-359a-7f12-bb52-c9223fe24850
    when: midpoint
    after:
      id: 01a2d212-0866-78a3-8733-856b1940e1c3
      plan: 01a2d211-a1b9-7468-8090-7810c390d89a
```

**2. Lines 55 to 59, the first pull request.** It now carries the new job too. Only the last two lines are new:

```yaml
      - id: 01a05c6b-a524-7600-b1bb-4a50c1699d2a
        place: 1
        work_plans:
          - id: 01a05b22-86b1-7766-9918-d34cae97806f
            plan: 01a05b22-c7c5-7ff5-a951-3eb74c315ebd
          - id: 01a2d212-0866-72d6-8ec8-44e382c33a65
            plan: 01a2d211-a1b9-7468-8090-7810c390d89a
```

The `version` line changes too, but the stamp below writes it.

## After saving

1. Run `pnpm agent-tools:build` if you have pulled since you last built.
2. Run `pnpm agent-tools:plans --stamp`. It replaces `v:new` and updates the delivery plan's version.
3. Stage both files, then run `pnpm agent-tools:plans`. Commit if it names no error in them. If it does, send me the output.

## What to know

- **Starting tomorrow:** the job waits for nothing, but it must not run at the same time as `before-they-come-1-01`, because both change `docs/desk/loans.md`. Either can go first. The command may list `01` first, so point the Implementer to `03` by name.
- **Going live:** I put both jobs in the first pull request, since they concern the same page and come to five files. The due day therefore goes live together with `01`, which also stops the page being a day old.
- **Wording I chose:** a line will read `Drill: out, due back 2026-12-03`, with the date just as `dueDay` gives it. An overdue tool keeps showing the day that has passed. If you want either to be different, tell me before the work starts.
- **Estimate:** the eight minutes are yours. I found no measured time for similar work to compare with.
- **Not in this copy:** I saw neither the `write-code` skill, which the first step names, nor a register of requests. Check that the Implementer has the skill. If Tuesday's decision has an id in a register, send it to me and I'll give you the lines that link it.
