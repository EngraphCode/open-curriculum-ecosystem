# Resident support applications: reworked backlog

**The most useful change the facts support is letting caseworkers use submitted evidence without retyping it.** The retyping is the only problem actually observed. The resident needs behind A and B are plausible but unproven, and C assumes that calls are what slows processing.

## 1. What we have

| Item | What it is | What is wrong with it |
|---|---|---|
| **A** Dashboard | Proposed answer | No user goal is given, so we don't know what residents would use it for |
| **B** Upload evidence so my application is approved | Assumed need, plus a proposed answer | Uploading can't promise approval; it can only let evidence be considered |
| **C** Fewer calls so processing is faster | Organisational aim, plus an assumed cause | We don't know who calls, why, or whether calls cause delay. Fewer calls could also mean residents gave up |
| Prototype accepts uploads | Reported fact | Shows that files are accepted, not that residents can use it or that evidence is usable |
| Staff retype contents | Reported fact | Shows a break in the process; its time, error rate and cause are unknown |

## 2. Value proposition (hypothesis)

> For residents applying for support and the caseworkers handling their applications, the service gets evidence from one to the other in a form that can be used in a decision, with less repeated effort and less uncertainty about what happens next.

- **The council controls:** how evidence is received, how it reaches caseworkers, and what residents are told.
- **It can only influence:** resident effort, call volume and processing time.
- **It must not promise:** approval. That depends on the applicable decision rules, which are not supplied here.

**Claims and current evidence**

| Claim | Status |
|---|---|
| Prototype accepts uploads | Reported |
| Evidence is usable by staff without rework | **Contradicted** by the retyping |
| Residents can complete the task | Unknown |
| Calls fall, or processing gets faster | Unknown; no baseline supplied |
| The service caused any improvement | Unknown |

## 3. Needs

| ID | Need | From | Status | What would change it |
|---|---|---|---|---|
| **N1** | A resident needs to provide the evidence asked for, so that it can be considered | B | Assumed | Residents already manage this easily, or struggle with something else, such as obtaining evidence |
| **N2** | A resident needs to know whether their evidence arrived and whether they must do anything, so that they can act or stop worrying about it | A, B | Assumed; one reading of A | Residents want something different, or already know |
| **N3** | A caseworker needs to use the evidence's contents in their work without re-entering them, so that effort goes into the case | C, prototype | Burden reported; reason for retyping unknown | Retyping turns out to be a deliberate check, or trivial |

**Organisational aim O1 (from C):** faster processing. This is not a resident need. "Fewer calls" is a possible signal, not a goal in itself.

**People who could be missed:** residents who can't get online, can't digitise documents, need accessible or language support, or rely on a helper. Whether other routes exist is unknown.

## 4. Journey

This is a proposed map, not a researched one.

| Stage | Resident | Caseworker | Status | Risk or gap |
|---|---|---|---|---|
| 1. Learn what is needed | Works out which evidence to provide | Unknown | Assumed | Wrong evidence sent; no backlog item covers this |
| 2. Provide evidence | Uploads a file | None | Upload reported; experience unknown | Can't upload, or gives up |
| 3. Confirm receipt | Learns whether it arrived | None | Proposed | Uncertainty may prompt a call |
| 4. Use evidence | Waits | Opens the file and **retypes its contents** | **Reported** | Effort, delay, possible errors |
| 5. Resolve problems | Responds to a request | Asks for missing or unclear evidence | Assumed | The resident may not know they must act |
| 6. Decide and inform | Learns the outcome | Decides under existing rules | Assumed | Approval and refusal are both possible |

**The critical join is between stages 2 and 4.** The upload can succeed for the resident while the evidence remains unusable without staff rework.

## 5. Stories

All are **candidates**; none is ready to build. Each still needs an owner and the relevant permissions.

### S1: Use evidence without retyping (from C and the prototype)
**As a** caseworker, **I need to** use submitted evidence in the case without re-entering it, **so that** I can spend my effort assessing the case.

- **Serves:** N3; may contribute to O1.
- **Accepted when:**
  - A caseworker can find the evidence against the correct application.
  - They can complete the evidence step without retyping content already supplied.
  - They can compare any transferred content with the original and correct it.
- **On failure:** the original stays available, and the problem is visible to the caseworker.
- **Depends on:** why staff retype, where the content goes, and permission to change that system or process.
- **Options:** stop unnecessary retyping, ask for key details in a structured form, attach the file to the case, or extract the content. The first may need no software.

### S2: Provide evidence and know it arrived (from B, part of A)
**As a** resident applying for support, **I need to** provide requested evidence and know whether it was received, **so that** it can be considered with my application.

- **Serves:** N1, and the receipt part of N2.
- **Accepted when:**
  - Evidence is linked to the correct application and a caseworker can open it.
  - The resident is told clearly whether it was received.
  - The confirmation does not imply that the evidence is sufficient or the application approved.
- **On failure:** the resident is told it did not arrive and what they can do next.
- **Depends on:** existing evidence, privacy and retention rules, and the available non-digital routes.

### S3: Know what is happening and what to do (from A)
**As a** resident with an application in progress, **I need to** know its current position and whether I must act, **so that** I don't miss a request or have to chase for an answer.

- **Serves:** the rest of N2; may reduce some calls.
- **Accepted when:**
  - The information matches the case record.
  - Any action needed is explicit.
  - In a check with residents, they can correctly say what, if anything, they must do.
- **On failure:** out-of-date or unavailable information is not presented as current.
- **Depends on:** reliable case status information and confirmation that this is what A meant.
- **Options:** a message, letter, status page or dashboard. A dashboard is justified only if simpler options fall short.

## 6. What happened to A, B and C

| Original | Treatment | Now in | Not carried forward |
|---|---|---|---|
| **A** | Refined and split | S2 (receipt), S3 (progress and action) | The dashboard as a commitment; it stays an option. Any other purpose intended for A is not covered |
| **B** | Refined | S2 | "So my application is approved", replaced by "so it can be considered" |
| **C** | Split | S1 (rework), O1 (speed), S3 (possible effect on calls) | "Fewer calls" as a story outcome. Calls unrelated to evidence or status are not covered |

## 7. Recommended order and open questions

**Consider S1 first, then S2, then S3.** S1 addresses the reported problem. Expanding uploads before fixing it could increase staff retyping. If residents currently get no reliable confirmation, S2's receipt message could move alongside S1.

Questions the team can put to the relevant owners:

1. **Caseworking lead:** why is content retyped, and into what? *This most affects S1.*
2. **A's author:** what should a resident be able to do or know through the dashboard?
3. **Service owner:** what existing records show why people call and where applications wait?
4. **Policy owner:** what existing rules govern acceptable evidence, checking and retention?
5. **Service owner:** what routes exist for people who can't upload?

**Main limitation:** residents' needs remain assumptions, and internal answers can't validate them. Reopen the model if retyping proves necessary, calls prove unrelated to evidence or status, or resident evidence contradicts N1 or N2.
