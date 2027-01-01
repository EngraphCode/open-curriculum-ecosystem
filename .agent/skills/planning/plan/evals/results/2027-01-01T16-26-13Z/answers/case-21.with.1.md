Save one new work plan and change the live delivery plan `before-they-come-1` that it serves. That plan already takes on "the page of tools, and what it says of each", and its strategic plan is agreed, so no new yes is needed. I ran nothing, so neither file is checked yet.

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
  p:conflictsWith :01a2d212-0866-77b3-806a-e945153579cc ;
  p:estimateMinutes 8 ;
  p:writes "tool-library/src/web/tools-page.ts",
    "tool-library/src/web/tools-page.test.ts",
    "tool-library/docs/desk/loans.md" ;
  p:hasDecision :01a2d211-a1b9-70e6-84e1-46d82c3f876c,
    :01a2d212-0866-70df-816c-b4e31eb931d0,
    :01a2d212-0866-7322-81f9-40721389ffc4 ;
  p:findsFirst :01a2d212-0866-748d-87c1-c58d85d1e227,
    :01a2d212-0866-759d-85c8-36f4b3129b58,
    :01a2d212-0866-78a3-8733-856b1940e1c3 ;
  p:updatesAfter :01a2d212-0866-7552-866d-b512b688266b ;
  p:hasCriterion :01a2d211-a1b9-73d9-8d5e-e2d3d4fe6dea ;
  p:hasGain :01a2d211-a1b9-7380-86ea-2760cbd80e40 .

:01a2d212-0866-70ec-8747-3f01bd26b001
  p:toPlan :01a05d1a-23a0-7d82-b652-a56eec28983a .

:01a2d212-0866-77b3-806a-e945153579cc
  p:toPlan :01a05b22-c7c5-7ff5-a951-3eb74c315ebd .

:01a2d212-0866-748d-87c1-c58d85d1e227
  p:path "tool-library/src/loans/due-day.ts" .

:01a2d212-0866-759d-85c8-36f4b3129b58
  p:path "tool-library/src/loans/loan.ts" .

:01a2d212-0866-78a3-8733-856b1940e1c3
  p:path "tool-library/docs/desk/loans.md" .

:01a2d212-0866-7552-866d-b512b688266b
  p:path "tool-library/docs/desk/loans.md" .

:01a2d211-a1b9-70e6-84e1-46d82c3f876c
  p:place 1 ;
  p:question "How does the line read for a tool that is out?" .

:01a2d211-a1b9-7c8c-8b2c-ddb55d93a846
  a p:Entry ;
  p:place 1 ;
  p:text "`Drill: out, due back 2026-12-05`, with the day just as `dueDay` gives it, since that is the simplest form that says it in full." ;
  p:entryOf :01a2d211-a1b9-70e6-84e1-46d82c3f876c ;
  p:ofField p:answer ;
  p:readAs p:asSettled .

:01a2d212-0866-70df-816c-b4e31eb931d0
  p:place 2 ;
  p:question "What does the line say when that day has passed and the tool is still out?" .

:01a2d212-0866-79fa-8688-422c63532edc
  a p:Entry ;
  p:place 1 ;
  p:text "The same, with the day on which it was due, since that stays true and needs no second rule." ;
  p:entryOf :01a2d212-0866-70df-816c-b4e31eb931d0 ;
  p:ofField p:answer ;
  p:readAs p:asSettled .

:01a2d212-0866-7322-81f9-40721389ffc4
  p:place 3 ;
  p:question "What is there already that does a part of this?" .

:01a2d212-0866-74f6-8f9c-4231868afad2
  a p:Entry ;
  p:place 1 ;
  p:text "`dueDay` in `src/loans/due-day.ts` works out the day and is used unchanged; a search of `src/` found nothing that prints it." ;
  p:entryOf :01a2d212-0866-7322-81f9-40721389ffc4 ;
  p:ofField p:answer ;
  p:readAs p:asSettled .

:01a2d211-a1b9-73d9-8d5e-e2d3d4fe6dea
  p:place 1 ;
  p:hasProof :01a2d211-a1b9-751b-800d-6e37e67da1b2 .

:01a2d211-a1b9-751b-800d-6e37e67da1b2
  p:proofKind p:test ;
  p:runs "tool-library/src/web/tools-page.test.ts" .

:01a2d211-a1b9-730f-8971-80c1aedde48e
  a p:Entry ;
  p:place 1 ;
  p:text "The line of a tool that is out gives the day on which its loan is due, and the line of a tool that is in stays as it was." ;
  p:entryOf :01a2d211-a1b9-73d9-8d5e-e2d3d4fe6dea ;
  p:ofField p:text ;
  p:readAs p:asGoal .

:01a2d211-a1b9-7f48-840a-68596a73d6c3
  a p:Entry ;
  p:place 1 ;
  p:text "A drill lent for 7 days from 2026-11-28 gives `Drill: out, due back 2026-12-05`, and a drill with no loan gives `Drill: in`." ;
  p:entryOf :01a2d211-a1b9-751b-800d-6e37e67da1b2 ;
  p:ofField p:shows ;
  p:readAs p:asProof .

:01a2d211-a1b9-756e-8e08-ceeea9958da2
  a p:Entry ;
  p:place 1 ;
  p:text "For each tool that is out, the website will also say on which day it is due back." ;
  p:entryOf :01a2d211-a1b9-7468-8090-7810c390d89a ;
  p:ofField p:summary ;
  p:readAs p:asResult .

:01a2d212-0866-7d9d-83f4-3e01a13d9851
  a p:Entry ;
  p:place 2 ;
  p:text "The day comes from the loan, by the function that already works it out." ;
  p:entryOf :01a2d211-a1b9-7468-8090-7810c390d89a ;
  p:ofField p:summary ;
  p:readAs p:asResult ;
  p:layoutBefore " " .

:01a2d211-a1b9-75a0-85f7-ad3680d1add0
  a p:Entry ;
  p:place 1 ;
  p:text "The page says only that a tool is out, so a member at home has no way to learn the day except to ask the desk." ;
  p:entryOf :01a2d211-a1b9-7468-8090-7810c390d89a ;
  p:ofField p:why ;
  p:readAs p:asWhy .

:01a2d211-a1b9-717a-8c46-7a1dcfd255f3
  a p:Entry ;
  p:place 1 ;
  p:text "By the skill `write-code`, write `src/web/tools-page.test.ts` with the two cases of the proof, and see the case of the lent drill fail." ;
  p:entryOf :01a2d211-a1b9-7468-8090-7810c390d89a ;
  p:ofField p:job ;
  p:readAs p:asStep .

:01a2d211-a1b9-7d7d-8e1b-31428150bf80
  a p:Entry ;
  p:place 2 ;
  p:text "In `toolLine` of `src/web/tools-page.ts`, put `, due back ` and the result of `dueDay(loan)` after `out`." ;
  p:entryOf :01a2d211-a1b9-7468-8090-7810c390d89a ;
  p:ofField p:job ;
  p:readAs p:asStep ;
  p:layoutBefore " " .

:01a2d211-a1b9-77d7-859c-0f3159558df9
  a p:Entry ;
  p:place 3 ;
  p:text "At the end of `docs/desk/loans.md`, add the sentence `The website shows that day too, for each tool that is out.`" ;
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
  p:text "Read there when it is due, and choose a day for the job by that." ;
  p:entryOf :01a2d211-a1b9-7380-86ea-2760cbd80e40 ;
  p:ofField p:value .

:01a2d211-a1b9-79ec-8f81-451f375cad80
  a p:Entry ;
  p:place 1 ;
  p:text "Until now, people have telephoned the desk with this question." ;
  p:entryOf :01a2d211-a1b9-7380-86ea-2760cbd80e40 ;
  p:ofField p:happened .

:01a2d211-a1b9-71f5-8436-396ebba3c495
  a p:Entry ;
  p:place 1 ;
  p:text "Our own reading: the telephone rings less, and helpers have more time for the people in front of them." ;
  p:entryOf :01a2d211-a1b9-7468-8090-7810c390d89a ;
  p:ofField p:impact ;
  p:readAs p:asImpact .
```

## 2. Changed file: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`

**The midpoint** (now lines 36–40) moves to after `1-02`, because there are now three work plans:

```yaml
  - id: 01a05d68-359a-7f12-bb52-c9223fe24850
    when: midpoint
    after:
      id: 01a2d212-0866-7cb2-82ce-78828d5b8c69
      plan: 01a05a7b-7be2-7ee9-9daa-a2b5ac5c7c42
```

**A new checkpoint** goes after line 50, just before `stages:`:

```yaml
  - id: 01a2d212-0866-72d6-8ec8-44e382c33a65
    when: before pull request
    before:
      id: 01a2d212-0866-7447-857d-ad75da3387a7
      pull_request: 01a2d212-0866-7de3-8ec9-4452df078776
```

**A new pull request** goes after line 64, just before the closing `---`:

```yaml
      - id: 01a2d212-0866-7de3-8ec9-4452df078776
        place: 3
        work_plans:
          - id: 01a2d212-0866-7f6b-8bd3-85e2fbbd174c
            plan: 01a2d211-a1b9-7468-8090-7810c390d89a
```

Leave the `version` line alone, since the stamp below rewrites it.

## 3. What to run

1. `pnpm agent-tools:build`
2. `pnpm agent-tools:plans --stamp`
3. Stage both files.
4. `pnpm agent-tools:plans`. If it names an error in either file, send it to me before you commit.
5. Commit both files together, so that the Implementer finds them.

## What you should know

- **It can start tomorrow, unless `before-they-come-1-01` is being worked on then.** Both jobs write `docs/desk/loans.md`, so they must not run at once, and the plan says so. Either may go first.
- **The page may be a day behind until `1-01` is done.** The delivery plan says that the page is often a day old, and the due day will be no fresher.
- **I settled two small things.** The day appears as `dueDay` gives it, for example `Drill: out, due back 2026-12-05`. A tool that is late keeps showing the day on which it was due. If you want either one different, tell me before the work starts.
- **The eight minutes are your figure.** I found no recorded time for similar work to check it against.
- **The Implementer needs the skill `write-code`,** which the plan names. It is not in this copy of the repository.
- **Does Tuesday's decision have an id in a register of requests?** I found no register in this copy. If it has one, send it to me and I will give you the lines that link it. The work need not wait for that.

You need nothing else from `started/`, so you can delete it once both files are saved.
