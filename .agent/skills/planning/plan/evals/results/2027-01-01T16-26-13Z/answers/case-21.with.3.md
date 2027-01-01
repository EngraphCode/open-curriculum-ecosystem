Your job fits under a plan that is already agreed and live, "Members see on the website whether they can have a tool". It needs one new work plan and two small changes in that delivery plan. I have run nothing, so neither file has been checked yet.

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
  p:estimateMinutes 3 ;
  p:writes "tool-library/src/web/tools-page.ts",
    "tool-library/src/web/tools-page.test.ts",
    "tool-library/docs/desk/loans.md" ;
  p:conflictsWith :01a2d212-0866-74f6-8f9c-4231868afad2 ;
  p:hasDecision :01a2d211-a1b9-70e6-84e1-46d82c3f876c,
    :01a2d212-0866-748d-87c1-c58d85d1e227 ;
  p:findsFirst :01a2d212-0866-70df-816c-b4e31eb931d0,
    :01a2d212-0866-72d6-8ec8-44e382c33a65,
    :01a2d212-0866-79fa-8688-422c63532edc ;
  p:updatesAfter :01a2d212-0866-7322-81f9-40721389ffc4 ;
  p:hasCriterion :01a2d211-a1b9-73d9-8d5e-e2d3d4fe6dea ;
  p:hasGain :01a2d211-a1b9-7380-86ea-2760cbd80e40 .

:01a2d212-0866-70ec-8747-3f01bd26b001
  p:toPlan :01a05d1a-23a0-7d82-b652-a56eec28983a .

:01a2d212-0866-74f6-8f9c-4231868afad2
  p:toPlan :01a05b22-c7c5-7ff5-a951-3eb74c315ebd .

:01a2d211-a1b9-70e6-84e1-46d82c3f876c
  p:place 1 ;
  p:question "What does the line of a tool that is out say?" .

:01a2d211-a1b9-7c8c-8b2c-ddb55d93a846
  a p:Entry ;
  p:place 1 ;
  p:text "`Drill: out, due back 2026-12-05`, with the day just as `dueDay` returns it." ;
  p:entryOf :01a2d211-a1b9-70e6-84e1-46d82c3f876c ;
  p:ofField p:answer ;
  p:readAs p:asSettled .

:01a2d212-0866-748d-87c1-c58d85d1e227
  p:place 2 ;
  p:question "What does it say when that day has passed and the tool is still out?" .

:01a2d212-0866-7552-866d-b512b688266b
  a p:Entry ;
  p:place 1 ;
  p:text "The same words with the same day, and nothing about the tool being late." ;
  p:entryOf :01a2d212-0866-748d-87c1-c58d85d1e227 ;
  p:ofField p:answer ;
  p:readAs p:asSettled .

:01a2d212-0866-70df-816c-b4e31eb931d0
  p:path "tool-library/src/loans/due-day.ts" .

:01a2d212-0866-72d6-8ec8-44e382c33a65
  p:path "tool-library/src/loans/loan.ts" .

:01a2d212-0866-79fa-8688-422c63532edc
  p:path "tool-library/docs/desk/loans.md" .

:01a2d212-0866-7322-81f9-40721389ffc4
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
  p:text "The line of a tool that is out names its due day, and the line of a tool that is in is the same as before." ;
  p:entryOf :01a2d211-a1b9-73d9-8d5e-e2d3d4fe6dea ;
  p:ofField p:text ;
  p:readAs p:asGoal .

:01a2d211-a1b9-7f48-840a-68596a73d6c3
  a p:Entry ;
  p:place 1 ;
  p:text "For `Drill`, a loan of 7 days from 2025-11-28, which is long past, gives `Drill: out, due back 2025-12-05`, and no loan gives `Drill: in`." ;
  p:entryOf :01a2d211-a1b9-751b-800d-6e37e67da1b2 ;
  p:ofField p:shows ;
  p:readAs p:asProof .

:01a2d211-a1b9-756e-8e08-ceeea9958da2
  a p:Entry ;
  p:place 1 ;
  p:text "For a tool that is out, the website also says on which day it is due back, as `dueDay` already works it out." ;
  p:entryOf :01a2d211-a1b9-7468-8090-7810c390d89a ;
  p:ofField p:summary ;
  p:readAs p:asResult .

:01a2d211-a1b9-75a0-85f7-ad3680d1add0
  a p:Entry ;
  p:place 1 ;
  p:text "The page does not tell people how long a tool will be gone, and only the desk can answer them." ;
  p:entryOf :01a2d211-a1b9-7468-8090-7810c390d89a ;
  p:ofField p:why ;
  p:readAs p:asWhy .

:01a2d211-a1b9-717a-8c46-7a1dcfd255f3
  a p:Entry ;
  p:place 1 ;
  p:text "By the skill `write-code`, write the test in `src/web/tools-page.test.ts`, and see it fail." ;
  p:entryOf :01a2d211-a1b9-7468-8090-7810c390d89a ;
  p:ofField p:job ;
  p:readAs p:asStep .

:01a2d211-a1b9-7d7d-8e1b-31428150bf80
  a p:Entry ;
  p:place 2 ;
  p:text "In `toolLine` of `src/web/tools-page.ts`, add `, due back ` and the result of `dueDay(loan)` after `out`." ;
  p:entryOf :01a2d211-a1b9-7468-8090-7810c390d89a ;
  p:ofField p:job ;
  p:readAs p:asStep ;
  p:layoutBefore " " .

:01a2d211-a1b9-77d7-859c-0f3159558df9
  a p:Entry ;
  p:place 3 ;
  p:text "At the end of `docs/desk/loans.md`, add: The website shows that day for as long as the tool is out." ;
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
  p:text "They read on the website that somebody else has the tool." ;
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
  p:text "People have telephoned the desk to ask when a tool was due." ;
  p:entryOf :01a2d211-a1b9-7380-86ea-2760cbd80e40 ;
  p:ofField p:happened .

:01a2d211-a1b9-71f5-8436-396ebba3c495
  a p:Entry ;
  p:place 1 ;
  p:text "Our own reading: the telephone rings less often, and fewer jobs are given up because a tool is out." ;
  p:entryOf :01a2d211-a1b9-7468-8090-7810c390d89a ;
  p:ofField p:impact ;
  p:readAs p:asImpact .
```

## Changed file: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`

**1. The midpoint checkpoint (lines 36 to 40)** now comes after the new job, the second of three. The last two lines change:

```yaml
  - id: 01a05d68-359a-7f12-bb52-c9223fe24850
    when: midpoint
    after:
      id: 01a2d212-0866-78a3-8733-856b1940e1c3
      plan: 01a2d211-a1b9-7468-8090-7810c390d89a
```

**2. The first pull request (lines 55 to 59)** now carries the new job too. The last two lines are added:

```yaml
      - id: 01a05c6b-a524-7600-b1bb-4a50c1699d2a
        place: 1
        work_plans:
          - id: 01a05b22-86b1-7766-9918-d34cae97806f
            plan: 01a05b22-c7c5-7ff5-a951-3eb74c315ebd
          - id: 01a2d212-0866-7d9d-83f4-3e01a13d9851
            plan: 01a2d211-a1b9-7468-8090-7810c390d89a
```

## After you save

1. Run `pnpm agent-tools:plans --stamp`. It writes the new versions, so leave both version lines alone.
2. Stage everything under `.agent/plans/tiers/`.
3. Run `pnpm agent-tools:plans`. If it names an error, send it to me. If not, commit.

## What you should know

- **Agreement:** the job needs no new yes, because you agreed the strategic plan above it on 8 September.
- **Starting tomorrow:** it can start, but not while `before-they-come-1-01` is being worked on. Both change `docs/desk/loans.md`, and the plan says so. They share a pull request, so one can follow the other in either order.
- **Two choices I made:** tell me before the work starts if you want either one different.
  - The line reads `Drill: out, due back 2026-12-05`, with the day in the form that `dueDay` gives.
  - A tool that is late keeps its old day, and the page does not say that it is late.
- **Time:** I wrote 3 minutes, not 8, for an agent as the Implementer. That is my own estimate, since no similar job here has finished yet. For a person, your eight is reasonable.
- **Not in this copy of the repository:**
  - I saw no test for the tools page. If `src/web/tools-page.test.ts` already exists, the Implementer should add to it.
  - I did not find the `write-code` skill that the job names, so check that the Implementer has it.
  - I found no register of requests. If Tuesday's decision has an id in one, send it to me and I will give you the lines that link it.
