The plan is a new delivery plan, third in order under "Machines that work at home". I haven't checked it with the plans command, because I can't run anything here.

**New file: `.agent/plans/tiers/delivery-plans/machines-at-home-3.ttl`**

```turtle
@prefix v: <https://example.org/oce/planning/version/> .
@prefix : <https://example.org/oce/planning/> .
@prefix p: <https://example.org/oce/planning#> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .

:01a2d211-a0c3-77c3-8df7-98f70abaa06e
  a p:DeliveryPlan ;
  p:hasVersion v:new ;
  p:title "Each machine's sheet is on its page" ;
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
  p:text "The page of each machine is opened on the website as a member sees it, and the sheet is opened from there; one page with no sheet, or with the sheet of another machine, fails it." ;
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
  p:text "The library has 31 machines, and the website will show, on the page of each one, the sheet that explains how to use it." ;
  p:entryOf :01a2d211-a0c3-77c3-8df7-98f70abaa06e ;
  p:ofField p:summary ;
  p:readAs p:asResult .

:01a2d211-a0c3-744d-8f6b-f53269cac9b8
  a p:Entry ;
  p:place 2 ;
  p:text "Open, for the makers: may the library show their sheets on its website?" ;
  p:entryOf :01a2d211-a0c3-77c3-8df7-98f70abaa06e ;
  p:ofField p:summary ;
  p:readAs p:asOpenQuestion ;
  p:layoutBefore " " .

:01a2d212-0866-759d-85c8-36f4b3129b58
  a p:Entry ;
  p:place 3 ;
  p:text "Open, for the owner: what becomes of this plan if some makers say yes and others say no?" ;
  p:entryOf :01a2d211-a0c3-77c3-8df7-98f70abaa06e ;
  p:ofField p:summary ;
  p:readAs p:asOpenQuestion ;
  p:layoutBefore " " .

:01a2d211-a0c3-7b13-8323-1271f0fc381d
  a p:Entry ;
  p:place 1 ;
  p:text "A member could not start the hedge cutter at home, and the sheet that shows how lay in the library's drawer the whole time." ;
  p:entryOf :01a2d211-a0c3-77c3-8df7-98f70abaa06e ;
  p:ofField p:why ;
  p:readAs p:asWhy .

:01a2d212-0866-77b3-806a-e945153579cc
  a p:Entry ;
  p:place 2 ;
  p:text "The desk is shut from Saturday at four, so on Sunday evening there was nobody to ask." ;
  p:entryOf :01a2d211-a0c3-77c3-8df7-98f70abaa06e ;
  p:ofField p:why ;
  p:readAs p:asWhy ;
  p:layoutBefore " " .

:01a2d212-0866-70df-816c-b4e31eb931d0
  a p:Entry ;
  p:place 3 ;
  p:text "Our own reading: the same can happen with any machine whose sheet stays at the library, and each time a loan is wasted." ;
  p:entryOf :01a2d211-a0c3-77c3-8df7-98f70abaa06e ;
  p:ofField p:why ;
  p:readAs p:asWhy ;
  p:layoutBefore " " .

:01a2d211-a0c3-73ca-8849-4b75b9d73b1c
  a p:Entry ;
  p:place 1 ;
  p:text "Takes on the sheets of the machines that the library has, so that each can be read away from the desk and at any hour." ;
  p:entryOf :01a2d211-a0c3-77c3-8df7-98f70abaa06e ;
  p:ofField p:intent ;
  p:readAs p:asResult .

:01a2d212-0866-79fa-8688-422c63532edc
  a p:Entry ;
  p:place 2 ;
  p:text "Leaves the trial at the bench and the parts of each machine to the two plans before it." ;
  p:entryOf :01a2d211-a0c3-77c3-8df7-98f70abaa06e ;
  p:ofField p:intent ;
  p:readAs p:asResult ;
  p:layoutBefore " " .

:01a2d211-a0c3-79b3-8893-e1e0277007a1
  a p:Gain ;
  p:place 1 ;
  p:who "A member who has a machine at home while the desk is shut" .

:01a2d211-a0c3-7996-8670-33978a3fe746
  a p:Entry ;
  p:place 1 ;
  p:text "They want to begin, and cannot get it to start." ;
  p:entryOf :01a2d211-a0c3-79b3-8893-e1e0277007a1 ;
  p:ofField p:when .

:01a2d211-a0c3-7872-8318-b674a165775b
  a p:Entry ;
  p:place 1 ;
  p:text "Look up how it is started, and go on with the job." ;
  p:entryOf :01a2d211-a0c3-79b3-8893-e1e0277007a1 ;
  p:ofField p:value .

:01a2d211-a0c3-7d67-87e1-03809096fccf
  a p:Entry ;
  p:place 1 ;
  p:text "On Sunday 15 November 2026 a member could not get the hedge cutter to start, and on the Monday brought it back without having cut anything." ;
  p:entryOf :01a2d211-a0c3-79b3-8893-e1e0277007a1 ;
  p:ofField p:happened .

:01a2d211-a0c3-7061-8ed7-ee1bf4145c27
  a p:Entry ;
  p:place 1 ;
  p:text "Our own reading: a job that was meant for the weekend gets done that weekend, and does not wait for another loan." ;
  p:entryOf :01a2d211-a0c3-77c3-8df7-98f70abaa06e ;
  p:ofField p:impact ;
  p:readAs p:asImpact .
```

No other file changes.

**When you save it**
- **Path:** the path you gave is the strategic plan, which this plan serves. Delivery plans have their own folder, so this one goes there as number 3. It is `.ttl` because that is what your tool writes now.
- **Stamp and check:** run `pnpm agent-tools:plans --stamp`, which replaces `v:new`, and then `pnpm agent-tools:plans`.

**What to know about the plan**
- **Only `named` for now:** plan 2 is still `named` too, so it gets written in full first. This one has no stages, checkpoints or work plans yet. Before work on it starts, it needs those and a short list of objectives signed by you.
- **No new agreement needed:** your yes to the strategic plan covers it. It will be the third of the four delivery plans that the strategic plan allows.
- **My wording:** the sentences marked "Our own reading" are my conclusions, as you told me of one case. How the finish is checked is also mine: open every machine's page and its sheet. I left Mrs Lind's name out.
- **Requests:** I found no register of requests in this copy. If you keep one and this answers an entry, send me its id.

**One question for you:** what happens if some makers say yes and others say no? You finish only with every machine's sheet, and drop the plan if the makers refuse, so a single refusal fits neither. The question is in the plan as open. You can ask the makers now, since their answer decides whether the plan goes ahead at all.
