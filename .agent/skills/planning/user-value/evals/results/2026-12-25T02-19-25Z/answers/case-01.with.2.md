# Support application backlog: value, needs, journey and stories

**The strongest candidate for next work is the handoff from uploaded evidence to casework (BC1).** It is the only problem you have actually observed: the prototype accepts uploads, but staff retype the contents. Upload can therefore "work" while processing gets no faster, or even gets slower.

A is a solution without a stated need, and nothing here is ready to build yet.

## 1. What we have

| Source | What it is | What is missing or wrong |
|---|---|---|
| **A**: residents need a dashboard | Proposed solution | What residents would use it for |
| **B**: upload evidence so my application is approved | Assumed need, plus a solution (upload) and an outcome (approval) | Upload can support a decision, but can't promise approval |
| **C**: fewer calls so processing is faster | Stated aim; its source is unclear | Which calls, why they happen, and whether they slow processing |
| **Prototype** | Observed: accepts uploads, staff retype contents | Whether residents can use it, how long retyping takes, and how many errors it causes |

## 2. Value proposition (hypothesis)

> For residents applying for support, and the caseworkers handling their applications, the service helps evidence get from the resident to the case in a form the caseworker can use, with less avoidable effort on both sides.

- **The council can control:** the submission route, guidance, confirmation, and how evidence reaches the case.
- **It can only influence:** call volume and processing time.
- **It must not promise:** approval. That depends on the application and the council's existing rules.
- **Possible conflict:** upload may be easier for residents while adding work for staff.
- **Who may be left out:** people who can't get online, scan or photograph documents, or who need someone to act for them. Whether other routes exist is unknown.

## 3. Needs

| ID | Need | From | Status | What would change it |
|---|---|---|---|---|
| **N1** | As a resident, I need to provide the evidence asked for, so that my application can be considered | B | Assumed | Residents already manage this, or struggle with something else, such as knowing what to send |
| **N2** | As a resident, I need to know what has happened to my application and whether I must act, so that I can respond or plan | A, possibly C | Our guess at what lies behind A | Residents or A's author describe a different purpose |
| **N3** | As a caseworker, I need the evidence content available where I work on the case, so that I can assess it without re-entering it | B, C, prototype | Retyping observed; need inferred | Retyping proves trivial, or serves a necessary check |
| **N4** | As a caseworker, I need to avoid preventable calls, so that I can spend time progressing cases | C | Stated; causes unknown | Calls are mostly necessary, or don't delay cases |

"Faster processing" is kept as a service outcome to measure, not treated as a resident need.

## 4. Journey

This covers the digital route only. Other routes are a gap, not assumed to be absent.

| Stage | Resident | Caseworker or service | Status | Need / source |
|---|---|---|---|---|
| 1. Learn what is needed | Works out what evidence to provide | Explains what is required | Proposed | N1 / B |
| 2. Provide evidence | Uploads it | Prototype accepts it | Acceptance observed; resident experience unknown | N1 / B |
| 3. Confirm receipt | Knows whether it arrived | Confirms or reports failure | Proposed | N1, N2 / A, B |
| **4. Use evidence** | Waits | **Retypes contents** | **Observed break** | N3 / B, C |
| 5. Resolve gaps | Responds to a request | Asks for what is missing, perhaps by phone | Proposed; call reasons unknown | N2, N4 / A, C |
| 6. Decide and inform | Learns the outcome | Decides under existing rules | Proposed | N2 / A, B |

## 5. Stories

All four are **candidates**. Owners and permissions are not yet named for any of them.

### BC1: Use submitted evidence without retyping
**From B and C. Serves N3.**

> As a caseworker assessing an application, I want submitted evidence content available in the case, so that I can use it without retyping it.

- **Accepted when:**
  - For an agreed set of evidence types, a caseworker can complete the assessment step without re-entering content.
  - The content can be checked against the original.
  - Content that can't be transferred is flagged, not silently lost or altered.
- **Check:** a caseworker follows a submission end to end, using the real case system or an agreed equivalent. A simulated system would not prove the real connection.
- **If it fails:** the original stays available, and staff can use the current manual process.
- **Depends on:** the case system, its owner, and permission to change the handoff.
- **Open:** what is retyped, where, and why? Could a structured form, or simply viewing the document, remove the need?

### B1: Provide evidence and know it arrived
**From B. Serves N1 and part of N2.**

> As a resident asked for supporting evidence, I want to submit it and know whether it was received, so that it can be considered with my application.

- **Accepted when:**
  - The evidence is linked to the correct application.
  - The resident sees a clear success or failure message.
  - Confirmation says "received", without implying sufficient or approved.
- **Check:** successful and failed submissions are both traced to the case. This does not show that residents find it usable.
- **If it fails:** the resident is told it did not arrive and what they can do next.
- **Depends on:** existing evidence rules, and the privacy and accessibility owners.
- **Open:** which evidence is accepted, and what other routes exist?

### A1: Know the application's position and next action
**From A. Serves N2. Hold until the purpose is confirmed.**

> As a resident with an application in progress, I want to know its current position and whether I need to act, so that I can respond or plan.

- **Accepted when:** the resident can get a position that matches the case record, including any action required of them.
- **Check:** compare what residents are shown with the case record across agreed situations. Whether they understand it needs separate evidence.
- **If it fails:** the service says the status is unavailable, and does not show a misleading one.
- **Depends on:** reliable case statuses and their owner.
- **Open:** is this the need behind A? A message, letter or dashboard could each meet it.

### C1: Remove one preventable cause of calls
**From C. Serves N4. Hold until a cause is identified.**

> As a caseworker, I want a known preventable cause of calls removed, so that I can spend that time progressing cases.

- **Accepted when:** the chosen cause is addressed, and residents can still get help when they need it.
- **Check:** compare calls for that reason before and after, alongside processing time and unresolved cases. A fall alone would not prove the change caused it, and could mean people gave up.
- **If it fails:** the existing contact route remains available.
- **Depends on:** knowing the call reasons, and the owner of the contact process.
- **Open:** which calls does C mean, incoming or outgoing?

## 6. What happened to A, B and C

| Original | Treatment | Now in | Not carried forward or not covered |
|---|---|---|---|
| **A** | Refined and held | N2, A1 | "Dashboard" stays as one option, not a requirement |
| **B** | Split | N1, N3; B1, BC1 | "So it is approved" becomes "so it can be considered"; help with understanding what evidence is needed has no story yet |
| **C** | Split | N3, N4; BC1, C1 | "Fewer calls" and "faster processing" are measured separately, as the link between them is unproven |

## 7. What the evidence supports

| Claim | Position |
|---|---|
| Prototype accepts uploads | Observed |
| Evidence flows usefully into casework | Contradicted by the retyping |
| Residents can use it, or want it | Unknown |
| Calls fall or processing speeds up | Unknown |
| The service causes either improvement | Unknown |

## 8. Decisions for the team

1. **Caseworker lead and case system owner:** what is retyped, and why? This decides whether BC1 is the right fix, and is the most useful question to settle first.
2. **Author of A:** what should a resident be able to do with the dashboard? If nobody can say, leave A1 on hold.
3. **Author of C:** which calls, and what suggests they slow processing?
4. **Service or policy owner:** what existing evidence rules and alternative routes apply?

These are questions for people on or near the team, not resident research. The answers can make the stories clearer, but **N1 and N2 will remain assumptions until there is evidence from residents**.
