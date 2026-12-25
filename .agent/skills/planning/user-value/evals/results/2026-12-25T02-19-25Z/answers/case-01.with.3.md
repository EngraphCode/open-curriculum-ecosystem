# Council support applications: reworked backlog

**The main finding:** the clearest problem you have evidence for isn't in A, B or C. The prototype accepts uploads, but staff retype what's in them. It may make sending evidence easier, but nothing shows that it makes processing faster, and the retyping adds staff work. I'd shape that piece first and hold the dashboard as one option among several.

## 1. What the backlog says

| Item | Statement | What it really is |
|---|---|---|
| A | Residents need a dashboard | A proposed solution. The need behind it isn't stated. |
| B | Resident wants to upload evidence | A proposed solution to an assumed need: getting evidence to the council |
| B | "...so my application is approved" | An outcome that upload can't promise. Evidence informs a decision, which may be a refusal. |
| C | Caseworker wants fewer calls | A stated wish. It's not known who raised it, what the calls are about or how many there are. |
| C | "...so processing is faster" | An untested causal claim |
| Prototype | Accepts uploads; staff retype contents | The only reported observation. How often, how long and why are unknown. |

## 2. Value

**Proposition (assumed, not proven):** a resident applying for support can get evidence to the council and know where they stand. A caseworker can use that evidence without re-entering it.

| Party | Possible value | Possible cost or harm |
|---|---|---|
| Resident | Less effort and uncertainty | Failed uploads; mistaking "received" for "approved"; exposure of sensitive documents |
| Resident who can't or won't use the online route | None from upload itself | Worse service if other routes are neglected |
| Caseworker | Less retyping and avoidable contact | Checking unclear files; correcting wrongly extracted data |
| Council | Possibly more capacity | Support and running costs; data protection duties |

- **The council controls** the submission route, confirmation, status information and staff handling.
- **It only influences** whether evidence is suitable, whether residents call and how long a case takes overall.
- **Approval** depends on the council's existing decision rules, which this model doesn't change.

**A conflict to keep visible:** fewer calls could mean residents are better informed, or that they gave up or couldn't get through. Call volume alone can't show success.

## 3. Needs

All resident needs below are hypotheses.

| ID | Need | From | Status | What would change it |
|---|---|---|---|---|
| N1 | A resident needs to provide the evidence asked for, so their application can be considered | B | Assumed | Residents already manage this easily, or struggle with something else, such as knowing what to send |
| N2 | A resident needs to know what has been received, what is outstanding and what happens next, so they can act or stop worrying about it | A, possibly C | Inferred | Residents want something else from A, or already get this |
| N3 | A caseworker needs evidence in a form they can use in the case, so they can assess it without re-entering it | Prototype, C | Retyping reported; need inferred | Retyping is trivial, or serves as a necessary check |
| N4 | A caseworker needs fewer avoidable interruptions, so they can progress cases | C | Stated in the backlog, not verified | Calls are few, necessary or handled by others |

**The case system may also be a user.** If extracted contents must go into one, its name, accepted formats and owner are unknown.

## 4. Journey

This is a proposed journey, except where marked as reported.

| Stage | Resident | Caseworker or service | Risk or gap | Links |
|---|---|---|---|---|
| 1. Learn what's needed | Finds out what evidence to provide | Explains existing requirements | Requirements not supplied | N1 |
| 2. Send evidence | Uploads, or uses another route | **Reported: prototype accepts uploads** | File fails; resident has no digital access | B, N1 |
| 3. Get confirmation | Learns it was received | Confirms receipt, not acceptance | Prototype behaviour unknown | A, B, N2 |
| 4. Use evidence | Waits | **Reported: staff retype contents** | Delay, errors, duplicate work | C, N3 |
| 5. Resolve gaps | Responds to a request | Asks for missing or unclear evidence | May cause calls | A, C, N2, N4 |
| 6. Decision | Learns the outcome | Decides under existing rules | May be refused; next steps not supplied | B |

Other routes, such as post, phone, in person or a helper, need their own journey if they exist. **The parts fail to meet between stages 2 and 4:** a successful upload still doesn't give staff usable information.

## 5. Stories

All are **candidates**. None is ready, because owners, permissions and dependencies aren't settled.

### S1. Submit evidence and get confirmation (from B)
> As a resident applying for support, I want to send the requested evidence and know it arrived, so that it can be considered with my application.

- **Accepted when:**
  - The evidence is attached to the correct application and an authorised caseworker can open it.
  - The resident gets confirmation that doesn't imply approval.
- **On failure:** the resident is told it wasn't received and what they can do next. Nothing is shown as received when it wasn't.
- **Evidence:** the prototype accepts uploads. Correct case matching and confirmation are unverified.
- **Depends on:** existing evidence rules, data protection approval and an alternative route.

### S2. Use evidence without retyping (from C and the prototype)
> As a caseworker, I want the details I need from submitted evidence available in the case, so that I can assess it without re-entering them.

- **Accepted when:**
  - For an agreed set of evidence types, a caseworker can complete the assessment step without retyping.
  - They can check details against the original and correct them.
- **On failure:** unreadable or uncertain content is flagged for manual handling, never silently accepted.
- **Evidence:** retyping is reported; its cause and scale are unknown.
- **Depends on:** which details are needed, where they go and permission to change that system.
- **Options:** ask for key details in a form, view the document beside the case, stop recording unneeded details, or extract automatically. Start with the simplest that works.

### S3. Know where the application stands (from A, may contribute to C)
> As a resident with an application in progress, I want to know what's been received, what's outstanding and what happens next, so that I can act when I need to.

- **Accepted when:**
  - The information matches the case record.
  - A resident can correctly say whether they need to do anything.
- **On failure:** out-of-date or unavailable status is labelled, with a way to get help.
- **Evidence:** none from residents.
- **Depends on:** reliable case status and an owner who keeps it current.
- **Options:** a message, letter, status page or dashboard. A dashboard isn't yet justified over the others.

## 6. What happened to A, B and C

| Original | Treatment | Now in | Not carried forward as a promise |
|---|---|---|---|
| **A** | Refined from solution to need | N2, S3 | That it must be a dashboard. It stays as an option. |
| **B** | Refined | N1, S1; receipt also supports N2 | That upload leads to approval |
| **C** | Split | Retyping: N3, S2. Avoidable contact: N4, with S1 and S3 as possible contributors. | That fewer calls mean faster processing. **Calls for other reasons aren't covered by any story.** |

## 7. What would count as success

| Claim | Current position |
|---|---|
| Upload is accepted | Reported for the prototype |
| The whole service works, from sending to assessment | Not shown; retyping exposes a gap |
| Residents can use it | Unknown |
| Residents get what they came for | Unknown |
| Calls or processing time fall | No measurements supplied |
| This work caused the fall | Not shown; staffing, demand or case mix could also explain it |

**The stories could all pass while residents still fail**, for example if they don't understand which evidence to send, or if the delay is a queue elsewhere.

## 8. Decisions for the team

1. **What is retyped, into where, and why?** This decides the shape of S2, and staff who do the work may be able to answer it directly.
2. **What are the calls about?** Existing records, if any, may show whether S1 or S3 could reduce them.
3. **Who asked for the dashboard, and what was it meant to solve?** This could confirm, change or drop S3.
4. **Who owns evidence rules, case status and case-system changes?** No story is ready until this is settled.

**Recommendation:** answer question 1 first, then shape S1 and S2 together so that upload ends in usable evidence. Keep S3 a candidate, and don't commit to a dashboard. The lack of resident research remains an open gap; this model doesn't start or commission any.
