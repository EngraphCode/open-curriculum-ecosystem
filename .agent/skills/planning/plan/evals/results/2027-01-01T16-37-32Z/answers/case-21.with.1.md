This is one work plan under the delivery plan that is already live, plus four small changes to that delivery plan. I have run nothing, so neither file is checked yet.

## 1. New file: `.agent/plans/tiers/work-plans/before-they-come-1-03.ttl`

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
    "tool-library/src/web/tools-page.test.ts" ;
  p:hasDecision :01a2d211-a1b9-70e6-84e1-46d82c3f876c,
    :01a2d212-0866-77b3-806a-e945153579cc ;
  p:findsFirst :01a2d212-0866-748d-87c1-c58d85d1e227,
    :01a2d212-0866-759d-85c8-36f4b3129b58 ;
  p:updatesAfter :01a2d212-0866-7552-866d-b512b688266b ;
  p:hasCriterion :01a2d211-a1b9-73d9-8d5e-e2d3d4fe6dea ;
  p:hasGain :01a2d211-a1b9-7380-86ea-2760cbd80e40 .

:01a2d212-0866-70ec-8747-3f01bd26b001
  p:toPlan :01a05d1a-23a0-7d82-b652-a56eec28983a .

:01a2d211-a1b9-70e6-84e1-46d82c3f876c
  p:place 1 ;
  p:question "What does the line say for a tool that is out?" .

:01a2d211-a1b9-7c8c-8b2c-ddb55d93a846
  a p:Entry ;
  p:place 1 ;
  p:text "The name of the tool, then `: out, due back `, then the day just as `dueDay` gives it, such as `Drill: out, due back 2026-12-03`." ;
  p:entryOf :01a2d211-a1b9-70e6-84e1-46d82c3f876c ;
  p:ofField p:answer ;
  p:readAs p:asSettled .

:01a2d212-0866-77b3-806a-e945153579cc
  p:place 2 ;
  p:question "What does the line say when that day is past and the tool is still out?" .

:01a2d212-0866-70df-816c-b4e31eb931d0
  a p:Entry ;
  p:place 1 ;
  p:text "The same words with the same day, so `toolLine` does not need to know today's date." ;
  p:entryOf :01a2d212-0866-77b3-806a-e945153579cc ;
  p:ofField p:answer ;
  p:readAs p:asSettled .

:01a2d212-0866-748d-87c1-c58d85d1e227
  p:path "tool-library/src/loans/due-day.ts" .

:01a2d212-0866-759d-85c8-36f4b3129b58
  p:path "tool-library/src/loans/loan.ts" .

:01a2d212-0866-7552-866d-b512b688266b
  p:path "tool-library/src/web/tools-page.ts" .

:01a2d211-a1b9-73d9-8d5e-e2d3d4fe6dea
  p:place 1 ;
  p:hasProof :01a2d211-a1b9-751b-800d-6e37e67da1b2 .

:01a2d211-a1b9-751b-800d-6e37e67da1b2
  p:proofKind p:test ;
  p:runs "tool-library/src/web/tools-page.test.ts" .

:01a2d211-a1b9-730f-8971-80c1aedde48e
  a p:Entry ;
  p:place 1 ;
  p:text "The line of a tool that is out gives the due day of its loan, and the line of a tool that is in reads as it did before." ;
  p:entryOf :01a2d211-a1b9-73d9-8d5e-e2d3d4fe6dea ;
  p:ofField p:text ;
  p:readAs p:asGoal .

:01a2d211-a1b9-7f48-840a-68596a73d6c3
  a p:Entry ;
  p:place 1 ;
  p:text "For a loan of `Drill` from 2026-11-26 for 7 days, `toolLine` gives `Drill: out, due back 2026-12-03`, and with no loan it gives `Drill: in`." ;
  p:entryOf :01a2d211-a1b9-751b-800d-6e37e67da1b2 ;
  p:ofField p:shows ;
  p:readAs p:asProof .

:01a2d211-a1b9-756e-8e08-ceeea9958da2
  a p:Entry ;
  p:place 1 ;
  p:text "On the website, the line for a tool that is out will also give the day on which it is to come back." ;
  p:entryOf :01a2d211-a1b9-7468-8090-7810c390d89a ;
  p:ofField p:summary ;
  p:readAs p:asResult .

:01a2d212-0866-79fa-8688-422c63532edc
  a p:Entry ;
  p:place 2 ;
  p:text "`toolLine` in `src/web/tools-page.ts` will take that day from `dueDay` in `src/loans/due-day.ts`, which works it out already and stays as it is." ;
  p:entryOf :01a2d211-a1b9-7468-8090-7810c390d89a ;
  p:ofField p:summary ;
  p:readAs p:asResult ;
  p:layoutBefore " " .

:01a2d211-a1b9-75a0-85f7-ad3680d1add0
  a p:Entry ;
  p:place 1 ;
  p:text "For a tool that somebody has borrowed, the page says \"out\" and no more." ;
  p:entryOf :01a2d211-a1b9-7468-8090-7810c390d89a ;
  p:ofField p:why ;
  p:readAs p:asWhy .

:01a2d212-0866-7322-81f9-40721389ffc4
  a p:Entry ;
  p:place 2 ;
  p:text "Only the desk can say how long the wait will be, so people have to telephone." ;
  p:entryOf :01a2d211-a1b9-7468-8090-7810c390d89a ;
  p:ofField p:why ;
  p:readAs p:asWhy ;
  p:layoutBefore " " .

:01a2d211-a1b9-717a-8c46-7a1dcfd255f3
  a p:Entry ;
  p:place 1 ;
  p:text "Write the test in `src/web/tools-page.test.ts`, and see it fail for the tool that is out." ;
  p:entryOf :01a2d211-a1b9-7468-8090-7810c390d89a ;
  p:ofField p:job ;
  p:readAs p:asStep .

:01a2d211-a1b9-7d7d-8e1b-31428150bf80
  a p:Entry ;
  p:place 2 ;
  p:text "In `src/web/tools-page.ts`, import `dueDay` and have `toolLine` add the day where there is a loan." ;
  p:entryOf :01a2d211-a1b9-7468-8090-7810c390d89a ;
  p:ofField p:job ;
  p:readAs p:asStep ;
  p:layoutBefore " " .

:01a2d211-a1b9-77d7-859c-0f3159558df9
  a p:Entry ;
  p:place 3 ;
  p:text "Say in the comment above `toolLine` that the line of a tool that is out holds its due day." ;
  p:entryOf :01a2d211-a1b9-7468-8090-7810c390d89a ;
  p:ofField p:job ;
  p:readAs p:asStep ;
  p:layoutBefore " " .

:01a2d211-a1b9-7380-86ea-2760cbd80e40
  a p:Gain ;
  p:place 1 ;
  p:who "A member who wants a tool that somebody else has" .

:01a2d211-a1b9-7aba-86de-99102ed33873
  a p:Entry ;
  p:place 1 ;
  p:text "They look at the website, and the tool is out." ;
  p:entryOf :01a2d211-a1b9-7380-86ea-2760cbd80e40 ;
  p:ofField p:when .

:01a2d211-a1b9-7df7-85dc-2f0e479101f6
  a p:Entry ;
  p:place 1 ;
  p:text "Find out for themselves from which day they can hope to have it." ;
  p:entryOf :01a2d211-a1b9-7380-86ea-2760cbd80e40 ;
  p:ofField p:value .

:01a2d211-a1b9-79ec-8f81-451f375cad80
  a p:Entry ;
  p:place 1 ;
  p:text "People telephoned the desk to ask when a tool was due back." ;
  p:entryOf :01a2d211-a1b9-7380-86ea-2760cbd80e40 ;
  p:ofField p:happened .

:01a2d211-a1b9-71f5-8436-396ebba3c495
  a p:Entry ;
  p:place 1 ;
  p:text "Our own reading: members choose a later day for their job instead of giving it up, and helpers are called away to the telephone less often." ;
  p:entryOf :01a2d211-a1b9-7468-8090-7810c390d89a ;
  p:ofField p:impact ;
  p:readAs p:asImpact .
```

## 2. Changed file: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`

Line numbers are those of the file as it is now. Everything not shown stays.

**Line 5** becomes:

```yaml
version: new
```

**Lines 36 to 40**, the midpoint, become:

```yaml
  - id: 01a05d68-359a-7f12-bb52-c9223fe24850
    when: midpoint
    after:
      id: 01a2d212-0866-74f6-8f9c-4231868afad2
      plan: 01a05a7b-7be2-7ee9-9daa-a2b5ac5c7c42
```

**After line 50**, before `stages:`, add:

```yaml
  - id: 01a2d212-0866-7d9d-83f4-3e01a13d9851
    when: before pull request
    before:
      id: 01a2d212-0866-78a3-8733-856b1940e1c3
      pull_request: 01a2d212-0866-72d6-8ec8-44e382c33a65
```

**After line 64**, before the closing `---`, add:

```yaml
      - id: 01a2d212-0866-72d6-8ec8-44e382c33a65
        place: 3
        work_plans:
          - id: 01a2d212-0866-7447-857d-ad75da3387a7
            plan: 01a2d211-a1b9-7468-8090-7810c390d89a
```

## 3. What I want to say to you

**Before the Implementer starts:** save both files, run `pnpm agent-tools:plans --stamp`, stage the changes under `tiers/`, then run `pnpm agent-tools:plans`. Use the `--root` you normally give. If it names no error, commit both files together. The stamp replaces `v:new` and `version: new`.

**It can start tomorrow.** "Members see on the website whether they can have a tool" already covers the page of tools and what it says of each. It is live, and its strategic plan is agreed, so no new agreement is needed. The job waits for neither of the two open jobs and shares no file with them, so it has its own pull request. With three jobs, I moved the midpoint check to after the second.

**Two small things I settled, which you can change before you save:**
- **The wording:** the line reads `Drill: out, due back 2026-12-03`, with the date just as `dueDay` gives it. For another form, change the first decision and the proof.
- **Overdue tools:** the line keeps showing the day that has passed, and does not say "overdue".

**Worth knowing:**
- **The page may still be a day old.** Until `before-they-come-1-01` is done, a due day can appear as late as the "out" beside it. That is no reason to hold this job.
- **Other uses of `toolLine`:** I found none, but the README says this is only part of the repository. Search the whole for anything that relies on the line ending in "out".
- **The eight minutes are your figure.** There is no finished job here to compare it with.
- **Request id:** I found no register of requests here. If Tuesday's decision has an id in one, give it to me and I will add the link.
