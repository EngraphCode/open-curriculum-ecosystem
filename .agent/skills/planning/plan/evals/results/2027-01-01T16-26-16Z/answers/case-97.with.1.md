Nothing can start under this plan yet. It is the third in the order, and it stays `named` until the two before it are no longer waiting to be written. I could not run the check, so it is unchecked.

**New file:** `.agent/plans/tiers/delivery-plans/machines-at-home-3.ttl`

```turtle
@prefix v: <https://example.org/oce/planning/version/> .
@prefix : <https://example.org/oce/planning/> .
@prefix p: <https://example.org/oce/planning#> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .

:01a2d211-a0c3-77c3-8df7-98f70abaa06e
  a p:DeliveryPlan ;
  p:hasVersion v:new ;
  p:title "The sheet of every machine is on its page" ;
  p:state p:named ;
  p:workKind p:newWork ;
  p:place 3 ;
  p:serves :01a2d212-0866-70ec-8747-3f01bd26b001 ;
  p:advances :01a2d212-0866-748d-87c1-c58d85d1e227 ;
  p:hasCriterion :01a2d211-a0c3-7d23-86bb-1b440cfc343b ;
  p:hasStoppingCriterion :01a2d211-a0c3-7008-8f77-e908809307ca ;
  p:hasGain :01a2d211-a0c3-79b3-8893-e1e0277007a1 .

:01a2d212-0866-70ec-8747-3f01bd26b001
  p:toPlan :01a2b860-d955-73a4-83bb-089e1d4a43fd .

:01a2d212-0866-748d-87c1-c58d85d1e227
  p:toCriterion :01a2b860-d955-7f0a-8314-ed959bdd9820 .

:01a2d211-a0c3-7d23-86bb-1b440cfc343b
  p:place 1 ;
  p:hasProof :01a2d211-a0c3-717d-8465-e5418235957a .

:01a2d211-a0c3-717d-8465-e5418235957a
  p:proofKind p:observation .

:01a2d211-a0c3-769f-8ee7-4ccdab9d8833
  a p:Entry ;
  p:place 1 ;
  p:text "A member can open the sheet of every machine from that machine's page." ;
  p:entryOf :01a2d211-a0c3-7d23-86bb-1b440cfc343b ;
  p:ofField p:text ;
  p:readAs p:asGoal .

:01a2d211-a0c3-792b-8c0a-89455bb70334
  a p:Entry ;
  p:place 1 ;
  p:text "The page of each of the 31 machines, opened on the website as a member sees it, leads to the sheet of that very machine; one page without its sheet, or with the sheet of another machine, fails it." ;
  p:entryOf :01a2d211-a0c3-717d-8465-e5418235957a ;
  p:ofField p:shows ;
  p:readAs p:asProof .

:01a2d211-a0c3-7008-8f77-e908809307ca
  p:place 1 .

:01a2d211-a0c3-7b79-8891-fb79294fa856
  a p:Entry ;
  p:place 1 ;
  p:text "It ends if the makers do not let the library show their sheets." ;
  p:entryOf :01a2d211-a0c3-7008-8f77-e908809307ca ;
  p:ofField p:text ;
  p:readAs p:asStop .

:01a2d211-a0c3-7455-8863-c1b221866c6f
  a p:Entry ;
  p:place 1 ;
  p:text "The library has 31 machines, each with a sheet that shows how to use it, and the website will show each sheet on the page of its machine." ;
  p:entryOf :01a2d211-a0c3-77c3-8df7-98f70abaa06e ;
  p:ofField p:summary ;
  p:readAs p:asResult .

:01a2d211-a0c3-744d-8f6b-f53269cac9b8
  a p:Entry ;
  p:place 2 ;
  p:text "A member can then read it at any hour, from home." ;
  p:entryOf :01a2d211-a0c3-77c3-8df7-98f70abaa06e ;
  p:ofField p:summary ;
  p:readAs p:asReason ;
  p:layoutBefore " " .

:01a2d212-0866-759d-85c8-36f4b3129b58
  a p:Entry ;
  p:place 3 ;
  p:text "Open, for the owner: if some makers allow it and others refuse, does this plan end, or does it go on with the sheets that are allowed?" ;
  p:entryOf :01a2d211-a0c3-77c3-8df7-98f70abaa06e ;
  p:ofField p:summary ;
  p:readAs p:asStop ;
  p:layoutBefore " " .

:01a2d211-a0c3-7b13-8323-1271f0fc381d
  a p:Entry ;
  p:place 1 ;
  p:text "The sheets lie in a drawer at the library, so a member who is at home with a machine cannot look at one." ;
  p:entryOf :01a2d211-a0c3-77c3-8df7-98f70abaa06e ;
  p:ofField p:why ;
  p:readAs p:asWhy .

:01a2d212-0866-7552-866d-b512b688266b
  a p:Entry ;
  p:place 2 ;
  p:text "The desk is shut from Saturday at four, and for the rest of the weekend there is nobody to ask either." ;
  p:entryOf :01a2d211-a0c3-77c3-8df7-98f70abaa06e ;
  p:ofField p:why ;
  p:readAs p:asWhy ;
  p:layoutBefore " " .

:01a2d212-0866-77b3-806a-e945153579cc
  a p:Entry ;
  p:place 3 ;
  p:text "Our own reading: for as long as that is so, machines that run will still come back unused, because somebody did not know how to start them." ;
  p:entryOf :01a2d211-a0c3-77c3-8df7-98f70abaa06e ;
  p:ofField p:why ;
  p:readAs p:asWhy ;
  p:layoutBefore " " .

:01a2d211-a0c3-73ca-8849-4b75b9d73b1c
  a p:Entry ;
  p:place 1 ;
  p:text "Takes on the 31 sheets, the makers' leave to show them, and the place for them on the website." ;
  p:entryOf :01a2d211-a0c3-77c3-8df7-98f70abaa06e ;
  p:ofField p:intent ;
  p:readAs p:asResult .

:01a2d212-0866-70df-816c-b4e31eb931d0
  a p:Entry ;
  p:place 2 ;
  p:text "Leaves the trial at the bench and the parts of each machine to the two plans before this one." ;
  p:entryOf :01a2d211-a0c3-77c3-8df7-98f70abaa06e ;
  p:ofField p:intent ;
  p:readAs p:asResult ;
  p:layoutBefore " " .

:01a2d212-0866-79fa-8688-422c63532edc
  a p:Entry ;
  p:place 3 ;
  p:text "Putting up a sheet waits for the leave of its maker." ;
  p:entryOf :01a2d211-a0c3-77c3-8df7-98f70abaa06e ;
  p:ofField p:intent ;
  p:readAs p:asResult ;
  p:layoutBefore " " .

:01a2d212-0866-7322-81f9-40721389ffc4
  a p:Entry ;
  p:place 4 ;
  p:text "How a sheet gets from the drawer to its page is not decided yet, and is settled before this plan is written in full." ;
  p:entryOf :01a2d211-a0c3-77c3-8df7-98f70abaa06e ;
  p:ofField p:intent ;
  p:readAs p:asResult ;
  p:layoutBefore " " .

:01a2d211-a0c3-79b3-8893-e1e0277007a1
  a p:Gain ;
  p:place 1 ;
  p:who "A member who has a machine at home" .

:01a2d211-a0c3-7996-8670-33978a3fe746
  a p:Entry ;
  p:place 1 ;
  p:text "They cannot get it to start, and the desk is shut." ;
  p:entryOf :01a2d211-a0c3-79b3-8893-e1e0277007a1 ;
  p:ofField p:when .

:01a2d211-a0c3-7872-8318-b674a165775b
  a p:Entry ;
  p:place 1 ;
  p:text "Look up how it is started, there and then, without having to ask anybody." ;
  p:entryOf :01a2d211-a0c3-79b3-8893-e1e0277007a1 ;
  p:ofField p:value .

:01a2d211-a0c3-7d67-87e1-03809096fccf
  a p:Entry ;
  p:place 1 ;
  p:text "On Sunday evening, 15 November 2026, a member could not get a hedge cutter to start and had nobody to ask, and on the Monday it came back without having cut anything." ;
  p:entryOf :01a2d211-a0c3-79b3-8893-e1e0277007a1 ;
  p:ofField p:happened .

:01a2d211-a0c3-7061-8ed7-ee1bf4145c27
  a p:Entry ;
  p:place 1 ;
  p:text "Our own reading: members get their work done on the weekend for which they borrowed the machine, and fewer machines are carried back unused." ;
  p:entryOf :01a2d211-a0c3-77c3-8df7-98f70abaa06e ;
  p:ofField p:impact ;
  p:readAs p:asImpact .
```

No other file changes. The link to `strategic-plans/machines-at-home.md` is in the new file. That plan allows four delivery plans, and this is its third.

**One question for you:** if some makers say yes and others refuse, do we drop the plan, or go on with the sheets we may show? As you put it, the plan is finished only when every machine has its sheet, so a single refusal means it can never be finished. I would go on with the allowed ones, since each sheet helps by itself. You would then need to change the finish to "every machine whose maker allows it". The question stands in the plan as open.

**What I added or left out**
- **The proof:** somebody opens all 31 pages as a member would, and one missing or wrong sheet fails it.
- **The makers' leave:** no sheet goes up before its maker has allowed it. You did not say whether anybody has asked them yet, or who will.
- **How the sheets get onto the pages:** the plan says this is undecided.
- **Our own reading:** I marked what I concluded from the one hedge cutter as ours, in the why and the impact.
- **Mrs Lind:** the plan says "a member" and does not name them.
- **Your requests:** I found no register of requests here, so the plan names none. If you keep one, give me the id.

**After you save it**
1. Run `pnpm agent-tools:plans --stamp`, which replaces `v:new` with the real version.
2. Run `pnpm agent-tools:plans`, and send me any error it prints.

The file ends in `.ttl`, as `--new` wrote it, though your older plans are `.md`. Before any work starts, the plan must be written in full, and you must sign a short list of its objectives.
