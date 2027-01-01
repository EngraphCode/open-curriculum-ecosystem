The plan is below. It is the third of the four delivery plans that `machines-at-home.md` may start. It is only `named` for now, because the parts plan before it is not written in full yet. No other file changes.

**`.agent/plans/tiers/delivery-plans/machines-at-home-3.ttl`**

```turtle
@prefix v: <https://example.org/oce/planning/version/> .
@prefix : <https://example.org/oce/planning/> .
@prefix p: <https://example.org/oce/planning#> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .

:01a2d211-a0c3-77c3-8df7-98f70abaa06e
  a p:DeliveryPlan ;
  p:hasVersion v:new ;
  p:title "The sheet of each machine is on its page" ;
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
  p:text "A member can open the sheet of every machine from that machine's page on the website." ;
  p:entryOf :01a2d211-a0c3-7d23-86bb-1b440cfc343b ;
  p:ofField p:text ;
  p:readAs p:asGoal .

:01a2d211-a0c3-792b-8c0a-89455bb70334
  a p:Entry ;
  p:place 1 ;
  p:text "The pages of all 31 machines are opened on the website as a member opens them, and each one leads to the sheet of that very machine. One page with no sheet, with a sheet that does not open or with that of another machine shows that the criterion is not met." ;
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
  p:text "Members will be able to read at home, on the library's website, the sheet that shows how to use the machine they have borrowed." ;
  p:entryOf :01a2d211-a0c3-77c3-8df7-98f70abaa06e ;
  p:ofField p:summary ;
  p:readAs p:asResult .

:01a2d211-a0c3-744d-8f6b-f53269cac9b8
  a p:Entry ;
  p:place 2 ;
  p:text "It is not known yet whether the makers allow this, so their answer comes before any sheet is put up." ;
  p:entryOf :01a2d211-a0c3-77c3-8df7-98f70abaa06e ;
  p:ofField p:summary ;
  p:readAs p:asReason ;
  p:layoutBefore " " .

:01a2d212-0866-759d-85c8-36f4b3129b58
  a p:Entry ;
  p:place 3 ;
  p:text "Open, for the owner: if some makers allow it and others do not, does the work go on for the machines whose makers do, or does it end?" ;
  p:entryOf :01a2d211-a0c3-77c3-8df7-98f70abaa06e ;
  p:ofField p:summary ;
  p:readAs p:asFact ;
  p:layoutBefore " " .

:01a2d211-a0c3-7b13-8323-1271f0fc381d
  a p:Entry ;
  p:place 1 ;
  p:text "The desk is shut from Saturday at four, and a member who could not start a machine on a Sunday had nobody to ask, while the sheet that shows how lay in the library's drawer." ;
  p:entryOf :01a2d211-a0c3-77c3-8df7-98f70abaa06e ;
  p:ofField p:why ;
  p:readAs p:asWhy .

:01a2d212-0866-7552-866d-b512b688266b
  a p:Entry ;
  p:place 2 ;
  p:text "Our own reading: the same will happen to others for as long as a sheet can be read only at the library." ;
  p:entryOf :01a2d211-a0c3-77c3-8df7-98f70abaa06e ;
  p:ofField p:why ;
  p:readAs p:asWhy ;
  p:layoutBefore " " .

:01a2d211-a0c3-73ca-8849-4b75b9d73b1c
  a p:Entry ;
  p:place 1 ;
  p:text "Takes on the sheets of the library's 31 machines, and the place on the website where each is found." ;
  p:entryOf :01a2d211-a0c3-77c3-8df7-98f70abaa06e ;
  p:ofField p:intent ;
  p:readAs p:asResult .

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
  p:text "Look up how it is started, without waiting for the desk to open." ;
  p:entryOf :01a2d211-a0c3-79b3-8893-e1e0277007a1 ;
  p:ofField p:value .

:01a2d211-a0c3-7d67-87e1-03809096fccf
  a p:Entry ;
  p:place 1 ;
  p:text "On Sunday evening, 15 November 2026, a member could not get a hedge cutter to start, and brought it back the next day without having cut anything." ;
  p:entryOf :01a2d211-a0c3-79b3-8893-e1e0277007a1 ;
  p:ofField p:happened .

:01a2d211-a0c3-7061-8ed7-ee1bf4145c27
  a p:Entry ;
  p:place 1 ;
  p:text "Our own reading: the job for which a machine was borrowed gets done on that same weekend." ;
  p:entryOf :01a2d211-a0c3-77c3-8df7-98f70abaa06e ;
  p:ofField p:impact ;
  p:readAs p:asImpact .
```

**One question for you**

If some makers say yes and others no, does the work go on for the machines whose makers agree, or does it end? "Every machine" and "if the makers do not let us" leave that open. It stands in the plan as an open question. If you want to go on with only some of the machines, the finish line has to change too.

**What I added, for you to check**
- **The proof:** all 31 pages are opened as a member would open them, and one missing or wrong sheet means it is not finished.
- **Two sentences marked `Our own reading:`:** that the same will happen to other members, and that jobs will then get done on the same weekend. You told me of one case.
- **The date:** I worked out 15 November from your clock.
- **Mrs Lind:** the plan says "a member", to keep the name out of the repository.

**When you save it**
- **File type:** it ends in `.ttl`, as the tool now writes plans, although its neighbours are `.md`.
- **Check it:** I could not run the check. Run `pnpm agent-tools:plans --stamp`, which replaces `v:new` with a real version, and then `pnpm agent-tools:plans`.
- **A possible error:** I found no label meant for an open question, so that entry is marked `p:asFact`. If the check objects, look there first.
- **Requests:** I found no register of requests in this copy. If you keep one, send me the id of this request and I will add the link.

**Before work starts**

The plan needs no agreement of its own, because you agreed the strategic plan. It cannot go live while the parts plan is still only `named` or `written`. By then it has to be written in full, with its first work plan and a short list of objectives for you to sign.
