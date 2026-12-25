# Use value of the curriculum-data API: subject mapping

There are no project files in this workspace, so this rests only on your description. Passing schema tests shows that responses have the agreed shape. It doesn't show that subject meaning survives the tool's mapping, or that teachers find resources.

I treat the lossy mapping as **the leading explanation, not an established cause**. The examples below are illustrative, not findings.

## Use value at each level

| Level | User | Intended use value | Claim to test |
|---|---|---|---|
| **Teacher task** | A teacher looking for material for a particular subject and class | Find suitable resources, or learn that none exist, without knowing how the data is classified | Teachers starting from their own subject terms reach suitable resources |
| **Consuming tool** | The teacher, through search, filters and labels | Turn the teacher's subject choice into the right set of resources, and show any uncertainty | The tool's subjects keep the source distinctions that matter to the task |
| **API contract** | The consuming tool (a system, not a teacher) | Interpret and map subjects correctly without guessing | Identity, definition, relationships and changes are explicit enough to map from |
| **Implementation** | The API contract, and the maintainers who uphold it | Deliver the promised meaning accurately and consistently | Real records and mapping code behave as the contract says |

The implementation level has **two sides**: the API's data and code, and the tool's mapping code. They may have different owners.

**How the levels connect:** the API implementation *realises* the contract. The contract *enables* faithful mapping, and the tool *relies on* it. Faithful mapping *may contribute to* findability, but doesn't guarantee it.

## Where evidence and changes belong

| Level | Evidence needed | Change belongs here if... | Possible change |
|---|---|---|---|
| **Teacher task** | Observed search attempts, including abandoned ones; the terms teachers use | Mapping is correct but teachers still fail | Revisit labels, navigation, ranking or content coverage |
| **Consuming tool** | Source subject → mapped subject → displayed results, for real failed searches | The API supplies the distinction and the tool drops it | Correct the mapping, retain source IDs, flag unmapped subjects |
| **API contract** | Whether an implementer can map correctly from the documentation and responses alone | The distinction is missing, ambiguous or undocumented | Define subject semantics, stable IDs, broader/narrower relationships and change policy |
| **API implementation** | Real responses compared with the authoritative curriculum source | The contract is clear but the data breaks it | Correct records or transformation code |

**The boundary between API and tool** needs its own check, because both sides can pass their tests while the join fails. Take "Combined Science" mapped to "Science":

- **The API distinguishes them and the tool collapses them:** change the tool.
- **The API returns only an undefined label:** change the contract, then the tool.
- **The tool's taxonomy has no equivalent:** both owners must agree on a rule, such as keeping the source subject alongside the broader one. Neither should silently pick the nearest match.

## Find the first point of loss

Take a few real failed searches and trace each one:

**teacher's term → tool's subject → mapping → API response → authoritative source**

Also check that a suitable resource exists. The first step where a needed distinction disappears shows where to investigate a change. If none disappears, the mapping explanation is wrong for that case, so look at coverage, ranking, labels or access instead.

## What to accept as proof

1. **Schema test:** the response has the right shape. *You report this passes.*
2. **Contract examples:** agreed subject cases have the documented meaning. *Not evidenced.*
3. **Integration test with the real tool:** those cases keep their meaning through to displayed results. *You report a failure here; I haven't seen a trace.* A mocked consumer wouldn't settle this.
4. **Teacher observation:** teachers complete the finding task. *You report they can't; the source and scale are unknown.*
5. **Before/after comparison:** findability improved, with other changes accounted for. *Not evidenced.*

Better lesson planning or pupil outcomes would be further claims, and none of these checks would prove them.

## Ownership

- **API team:** controls the meaning it publishes, the accuracy of its data and notice of changes. It can only influence how consumers map it.
- **Tool team:** controls mapping, display and handling of unmapped subjects.
- **Shared:** the agreed mapping cases and the integration check. Name one owner for these, or the gap is likely to return.
- **Not yet known:** who has authority over what counts as an equivalent subject. That's a curriculum judgement, not an engineering one.

## Recommendation

**Don't change the API schema yet.** Trace the failed searches first, then make the change at the first point of loss. Whichever side changes, add the shared integration check, because the current tests can pass while teachers still fail.

To start, I'd need one failed search, its API response and the tool's mapping rule. That could locate the loss for that case, though not show how common it is.
