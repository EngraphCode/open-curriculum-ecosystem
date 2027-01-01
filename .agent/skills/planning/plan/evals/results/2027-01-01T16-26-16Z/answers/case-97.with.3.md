The sheets plan is below as the third delivery plan. I have only read files, so **neither the stamp nor the plan check has been run on it**.

**New file: `.agent/plans/tiers/delivery-plans/machines-at-home-3.ttl`**

```turtle
@prefix v: <https://example.org/oce/planning/version/> .
@prefix : <https://example.org/oce/planning/> .
@prefix p: <https://example.org/oce/planning#> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .

:01a2d211-a0c3-77c3-8df7-98f70abaa06e
  a p:DeliveryPlan ;
  p:hasVersion v:new ;
  p:title "Every machine's sheet is on its page" ;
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
  p:text "A member can open the sheet of every machine from its page." ;
  p:entryOf :01a2d211-a0c3-7d23-86bb-1b440cfc343b ;
  p:ofField p:text ;
  p:readAs p:asGoal .

:01a2d211-a0c3-792b-8c0a-89455bb70334
  a p:Entry ;
  p:place 1 ;
  p:text "Each of the 31 machine pages is opened on the website as a member sees it, and that machine's own sheet opens from it; one page where it does not is enough to fail." ;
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
  p:text "The library will put the maker's sheet for each of its 31 machines on the website, on the page of that machine." ;
  p:entryOf :01a2d211-a0c3-77c3-8df7-98f70abaa06e ;
  p:ofField p:summary ;
  p:readAs p:asResult .

:01a2d211-a0c3-744d-8f6b-f53269cac9b8
  a p:Entry ;
  p:place 2 ;
  p:text "The sheet shows how the machine is used." ;
  p:entryOf :01a2d211-a0c3-77c3-8df7-98f70abaa06e ;
  p:ofField p:summary ;
  p:readAs p:asFact ;
  p:layoutBefore " " .

:01a2d212-0866-759d-85c8-36f4b3129b58
  a p:Entry ;
  p:place 3 ;
  p:text "Open, for the owner: if only some of the makers refuse, is the whole plan dropped, or do the other sheets still go up?" ;
  p:entryOf :01a2d211-a0c3-77c3-8df7-98f70abaa06e ;
  p:ofField p:summary ;
  p:readAs p:asFact ;
  p:layoutBefore " " .

:01a2d212-0866-7552-866d-b512b688266b
  a p:Entry ;
  p:place 4 ;
  p:text "Open, for the owner: who asks the makers?" ;
  p:entryOf :01a2d211-a0c3-77c3-8df7-98f70abaa06e ;
  p:ofField p:summary ;
  p:readAs p:asFact ;
  p:layoutBefore " " .

:01a2d211-a0c3-7b13-8323-1271f0fc381d
  a p:Entry ;
  p:place 1 ;
  p:text "The desk is shut from Saturday at four, so a member who cannot start a machine on a Sunday has nobody to ask." ;
  p:entryOf :01a2d211-a0c3-77c3-8df7-98f70abaa06e ;
  p:ofField p:why ;
  p:readAs p:asWhy .

:01a2d212-0866-77b3-806a-e945153579cc
  a p:Entry ;
  p:place 2 ;
  p:text "Our own reading: as long as the answer lies in a drawer at the desk, machines that run well will go on coming back unused." ;
  p:entryOf :01a2d211-a0c3-77c3-8df7-98f70abaa06e ;
  p:ofField p:why ;
  p:readAs p:asWhy ;
  p:layoutBefore " " .

:01a2d211-a0c3-73ca-8849-4b75b9d73b1c
  a p:Entry ;
  p:place 1 ;
  p:text "All 31 machine pages lead to the sheet that belongs to the machine." ;
  p:entryOf :01a2d211-a0c3-77c3-8df7-98f70abaa06e ;
  p:ofField p:intent ;
  p:readAs p:asResult .

:01a2d212-0866-70df-816c-b4e31eb931d0
  a p:Entry ;
  p:place 2 ;
  p:text "Putting up a sheet waits until its maker has said that the library may show it." ;
  p:entryOf :01a2d211-a0c3-77c3-8df7-98f70abaa06e ;
  p:ofField p:intent ;
  p:readAs p:asFact ;
  p:layoutBefore " " .

:01a2d211-a0c3-79b3-8893-e1e0277007a1
  a p:Gain ;
  p:place 1 ;
  p:who "A member with a borrowed machine at home" .

:01a2d211-a0c3-7996-8670-33978a3fe746
  a p:Entry ;
  p:place 1 ;
  p:text "They cannot get it to start, and the desk is shut." ;
  p:entryOf :01a2d211-a0c3-79b3-8893-e1e0277007a1 ;
  p:ofField p:when .

:01a2d211-a0c3-7872-8318-b674a165775b
  a p:Entry ;
  p:place 1 ;
  p:text "Look up how it is started, there and then." ;
  p:entryOf :01a2d211-a0c3-79b3-8893-e1e0277007a1 ;
  p:ofField p:value .

:01a2d211-a0c3-7d67-87e1-03809096fccf
  a p:Entry ;
  p:place 1 ;
  p:text "On Sunday evening, 15 November 2026, a member could not start the hedge cutter, and brought it back on Monday without having cut anything, while its sheet lay in the library's drawer." ;
  p:entryOf :01a2d211-a0c3-79b3-8893-e1e0277007a1 ;
  p:ofField p:happened .

:01a2d211-a0c3-7061-8ed7-ee1bf4145c27
  a p:Entry ;
  p:place 1 ;
  p:text "Our own reading: the job gets done on the weekend for which the machine was borrowed, and the member need not borrow it again for the same job." ;
  p:entryOf :01a2d211-a0c3-77c3-8df7-98f70abaa06e ;
  p:ofField p:impact ;
  p:readAs p:asImpact .
```

No existing file changes. The new plan links up to the strategic plan, which needs no link back.

**Questions for you** (both stand in the plan as open)
1. If only some makers refuse, do you drop the whole plan, or put up the other sheets? With even one sheet missing, the plan cannot finish as you defined it.
2. Who asks the makers?

**Please check**
- **Permission first:** I wrote that no sheet goes up before its maker agrees. You did not say so; I took it from your reason for dropping the plan.
- **My own reasoning:** The sentences that begin "Our own reading:" are mine, not yours.
- **Mrs Lind:** I left the name out. The plan says "a member".

**Why it is so short:** it is only `named`, like plan 2, so it has no checkpoints, stages or work plan yet. Those come when it is next in line, after plan 2 has been written in full. Your agreement to the strategic plan covers it, but you still sign a short list of objectives before work starts.

**After you save it**
1. Run `pnpm agent-tools:plans --stamp`, which replaces `v:new` with a version.
2. Stage the file and run `pnpm agent-tools:plans`. If it objects to `p:asFact` on the two open questions, send me the message. The templates show no label for a question, so I used the nearest one.
3. If you keep a register of requests, send me this request's id and I will give you the lines to add. There is no register in this copy.
