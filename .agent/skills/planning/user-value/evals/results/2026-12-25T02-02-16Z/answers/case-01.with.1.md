# Support application evidence: reworked backlog model

**Main finding:** as written, none of the three items can show that it is useful.
- **A** names a solution.
- **B** promises a decision that uploading cannot guarantee.
- **C** treats fewer calls as if it meant faster processing.

The one known break is after upload: staff retype the contents. I'd start there, with **S1**.

**Status:** everything below is a proposal or assumption unless marked *known*. The only known facts are the three backlog items, that the prototype accepts uploads, that staff retype the contents, and that no resident research has happened.

## 1. Value

**Proposition (to be tested):** a resident applying for support can provide evidence, know what happened to it, and know what to do next. A caseworker can use that evidence without recreating it.

| | Can commit to, once the owner agrees | Can only hope to influence |
|---|---|---|
| Resident | Clear receipt, honest status, a route when something fails | Approval, which depends on the decision and its criteria |
| Caseworker | Evidence attached to the right case in a usable form | Overall processing time |
| Council | Less duplicate handling | Total call demand, cost |

**Value conflict:** fewer calls could mean residents understand more, or that they gave up or couldn't get through. Call volume must not be the sole success measure.

## 2. Needs

All are hypotheses, including the caseworker needs. C shows what someone wants, not why calls happen.

| ID | Need | From | What would revise it |
|---|---|---|---|
| N1 | A resident needs to know where their application stands and whether they must act, so they can respond or plan | A | Residents are already clear, or need something else |
| N2 | A resident needs to provide relevant evidence in a way they can manage, so it can be considered | B | The difficulty is obtaining evidence, not sending it |
| N3 | A resident needs to know whether evidence arrived and is usable, so they can fix problems | A, B | Problems are rare or already resolved well |
| N4 | A caseworker needs to use evidence in the case without re-entering it, so they can spend effort on assessment | C, known retyping | Retyping serves a necessary check |
| N5 | A caseworker needs to resolve missing or unclear evidence with little back-and-forth, so the case can progress | C | Calls are mainly about other matters |
| N6 | A resident who cannot use the digital route needs another workable way to take part, so they are not excluded | Gap in A–C | Existing routes already meet this |

## 3. Journey

The start is learning that evidence is needed. The end is an understood outcome and next step, **not necessarily approval**.

| Stage | Resident | Staff | Needs | Status and possible failure |
|---|---|---|---|---|
| J1 Learn what is needed | Works out what to provide | May explain | N2, N6 | Proposed. Unclear request, or cannot enter the route |
| J2 Provide evidence | Uploads or uses another route | May assist | N2, N6 | Upload acceptance *known*; the rest is proposed. Lacks the document, or upload fails |
| J3 Confirm receipt | Learns whether it arrived | Handles failures | N3 | Unknown today. Resident assumes success |
| J4 Prepare evidence | Waits | **Retypes contents** | N4 | Retyping *known*. Possible errors and delay, unmeasured |
| J5 Resolve gaps | Clarifies or replaces evidence | Requests clarification | N1, N3, N5 | Proposed. Request missed, repeated contact |
| J6 Assess and decide | Waits | Assesses under existing rules | N1, N4 | Proposed. Evidence is usable but the application is unsuccessful |
| J7 Understand the outcome | Learns the result and next step | Communicates and supports | N1, N6 | Proposed. Outcome not understood |

## 4. Stories

All are **candidates**; none is ready.

### S1: Use submitted evidence without retyping (first)
- **Story:** as a caseworker handling a case with uploaded evidence, I can use its required contents in the case without retyping them, so I can get on with assessment.
- **Trace:** C, B → N4 → J4
- **Acceptance:**
  - Required contents are available in the correct case without manual transcription.
  - The original remains viewable, and the caseworker can spot and correct errors.
  - Unreadable or unmatched evidence is flagged, not silently dropped.
- **Check by:** a walkthrough from upload to casework with representative test documents, including poor ones.
- **Resolve first:** what is retyped, where, and why. The answer may be structured questions, viewing the original in the case, extraction, or dropping unnecessary fields.

### S2: Know whether evidence arrived
- **Story:** as a resident who has submitted evidence, I can tell whether it was received and what to do if it was not, so I don't have to guess.
- **Trace:** B, A → N3 → J2, J3
- **Acceptance:**
  - Confirmation appears only after receipt at an agreed boundary.
  - Failure is explicit and offers a recovery route.
  - Wording does not imply the evidence is sufficient or the application approved.
- **Check by:** success, failure and interruption tests. These cannot show that residents understand the wording.
- **Resolve first:** what counts as "received", and who handles failures.

### S3: See status and required action
- **Story:** as a resident awaiting an outcome, I can find the current status and any action I must take, so I know whether to act or wait.
- **Trace:** A → N1 → J5–J7
- **Acceptance:**
  - Status matches the case record, and required actions are distinct from waiting.
  - Unknown or outdated status is not presented as current.
- **Check by:** comparing displayed status with test cases in each state.
- **Resolve first:** which statuses are reliable, and the channel. A dashboard is one option; messages or letters are others.

### S4: Resolve an evidence problem
- **Story:** as a caseworker who finds an evidence problem, I can tell the resident what is needed and match their response to the case, so it can progress.
- **Trace:** C, B → N5, N3 → J5
- **Acceptance:**
  - The request identifies the problem and how to respond.
  - The response reaches the same case, and non-delivery is visible to staff.
- **Check by:** an end-to-end test of request, response and non-delivery.
- **Resolve first:** existing contact routes and who may make requests.

### Enabling work and uncovered need
- **E1, evidence handoff contract (enables S1, S2, S4):** defines case matching, preservation of the original, receipt meaning, failure handling and access responsibilities. Applicable council rules must come from their owners.
- **G1, alternative access (N6):** no story yet, because existing non-digital provision is unknown. Confirm it before treating upload or online status as the main route.

## 5. What happened to A, B and C

| Original | Treatment | Successors | Kept | Changed |
|---|---|---|---|---|
| **A** Dashboard | Refined | N1, N3; S3, partly S2 | Resident visibility | Dashboard becomes an option, not a need |
| **B** Upload for approval | Split | N2, N3; S1, S2, S4; E1 | Upload and its purpose of supporting an application | Approval removed as a promised result |
| **C** Fewer calls for speed | Split | N4, N5; S1, S4 | Caseworker effort and speed | Fewer calls and faster processing become separate hypotheses |

The existing upload function stays as **implemented prototype capability**. It partly covers N2, but does not show that residents can use it or that the service works end to end.

## 6. Outcome hypotheses

| ID | Hypothesis | What could prove it wrong | Useful signals |
|---|---|---|---|
| H1 | Removing retyping reduces handling effort and may speed processing | Checking takes as long, or delay lies elsewhere | Handling effort, corrections, waiting by stage |
| H2 | Clear receipt and status reduce avoidable calls | Calls are about other issues, or residents disengage | Call reasons **alongside** abandonment and use of other routes |
| H3 | Clearer evidence requests reduce repeat contact | Residents cannot obtain the evidence | Repeat requests and their reasons |

No baselines or targets were supplied, so I have set none. Passing story acceptance would not prove any of these hypotheses.

## 7. Next actions

1. **Delivery team and casework lead:** trace one test upload through retyping, and record each field, its destination and its purpose. This settles S1's scope.
2. **Service owner:** confirm the meaning of receipt, usable statuses, existing alternative routes, and any rules on evidence handling.
3. **Then:** refine S1 with E1, followed by S2. Hold any dashboard build until S3's status source and channel are settled.

**Open research questions, not commissioned here:** what do residents struggle with when providing evidence? What do they want to know while waiting? Who cannot use upload? Why do people call?

**Limits:** I reviewed this model myself; it has had no independent or stakeholder review. Revisit it if retyping proves to be a required check, call reasons contradict H2, or resident evidence challenges N1–N3 or N6.
