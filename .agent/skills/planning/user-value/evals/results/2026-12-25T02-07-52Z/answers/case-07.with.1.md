**The gap you describe sits at the seam between the API and the tool, and schema tests can't see it.** They show that responses have the right shape, not that a subject still means the same thing after the tool maps it. Start with the tool's mapping, and change the API only if its contract leaves out meaning the tool needs.

The working directory is empty, so this rests on your description. I have treated the mapping fault as your reported diagnosis, and I haven't seen the code, contract or teacher research. The examples are illustrative.

## Use value at each level

| Level | Who uses what, to accomplish what | Conditions and limits | Current status |
|---|---|---|---|
| **Teacher task** | A teacher uses search or browse to find and recognise resources suited to the subject, year and topic they are teaching. | Resources must exist, and labels must match how teachers think. Finding a resource doesn't prove it is suitable or improves learning. | Reported failing; scale and affected teachers unknown |
| **Consuming tool** | The tool uses curriculum data to offer subject choices and results that keep the source's distinctions. | It must handle broader, narrower, many-to-one and unmapped subjects, and disclose any loss. | Reported failing; mechanism unverified |
| **API contract** | The tool's developers rely on stable subject identity, definitions and relationships to build a faithful mapping. | The API can't guarantee what consumers do with the data, but it should state what they must preserve. | Structure passes; semantic adequacy unknown |
| **Implementation** | API code returns data that meets the contract; mapping code turns it into the tool's subjects without undeclared loss. | Correct code on each side can still combine into a wrong result. | API schema conformance only; mapping untested as far as I know |

The implementation level has two owners: the API team and the tool team.

## How meaning could be lost

Suppose the API distinguishes "Combined Science" from "Biology", and the tool maps both to "Science". Every response is valid, but a teacher filtering for Biology gets mixed results or none.

| What you find | Where the change belongs |
|---|---|
| The API supplies the distinction, and the tool drops or merges it | **Tool:** mapping table, data model or filters |
| The distinction is in the data but undocumented | **API contract:** definitions, relationships, consumer obligations |
| The distinction is missing or wrong in the response | **API implementation or source data**, plus the contract if it was never promised |
| The two vocabularies have no exact equivalent | **Joint decision** by curriculum and product owners; don't force a match in code |
| The mapping is faithful, but teachers still fail | **Tool experience or content:** labels, search, ranking or missing resources |

## Where evidence belongs

| Evidence | What it can show | What it can't show |
|---|---|---|
| API schema tests (existing) | Structure is valid | Meaning is present or preserved |
| API semantic checks | Identifiers, definitions and relationships are correct | The tool uses them properly |
| Mapping tests in the tool, using curriculum-reviewed cases | Distinctions survive, and unmapped values are visible | Teachers understand the result |
| End-to-end checks from source subject to displayed results | The expected resources can be retrieved | Teachers find them unaided |
| Observing teachers on realistic tasks | Whether they find and recognise suitable resources | Better teaching or pupil outcomes |

## Proposed changes

1. **Tool team: preserve subject meaning (candidate story).** A teacher choosing a subject sees resources for that subject, so they can pick one for their lesson.
   - Every source subject has a reviewed mapping: exact, broader, narrower or none.
   - Source identifiers are retained after mapping.
   - Unmapped subjects are flagged, never silently dropped or put in a default category.
   - Agreed test subjects return the expected resources, including the awkward cases.
2. **API team: clarify the semantic contract (enabling work, if the trace shows a gap).** Publish subject definitions, relationships, identifier stability and how changes are communicated.
3. **Both teams: own the seam.** Share a set of mapping cases, run them when either side changes, and name who decides disputed equivalences. That decision needs curriculum expertise.

## Next step

Take a few real failed teacher searches and trace each one: **source record → API response → mapped subject → index or filter → displayed result**. The first point where meaning changes shows who should act. If it never changes, the mapping diagnosis is wrong for that case, so look at labels, ranking or content coverage.

Include one subject that works as a comparison, and check whether failures cluster in particular subjects or phases, since an overall success rate could hide that.

**What you can claim:** today, only that the API conforms to its schema. Fixing the mapping would show that meaning is preserved for the cases tested. Only observing teachers can show that they now find resources.

If you share the subject mapping, a sample API response and a few failed searches, I can run the trace and draft the shared test cases.
