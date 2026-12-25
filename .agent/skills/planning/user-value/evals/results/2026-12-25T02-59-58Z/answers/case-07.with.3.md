# Use value for curriculum subject mapping

The workspace is empty, so this rests only on your description; I haven't seen the API, the tool or any teacher evidence. Examples below are illustrative.

**Main point:** the failure is at the join between the API and the consuming tool. Start by tracing a few failed searches end to end, then fix the layer where meaning is first lost. On your account that is the tool's mapping, but the API may be contributing if it doesn't publish enough meaning to map correctly.

## Use value at each level

| Level | User | Intended use value | What passing would show | Who controls it |
|---|---|---|---|---|
| **Teacher task** | A teacher looking for resources for a particular subject and stage | Find suitable resources using the subject terms they work with, and recognise why they match | Teachers complete real finding tasks | No single team; the tool has most influence |
| **Consuming tool** | The teacher, through search, filters and labels | Turn API subjects into the tool's own subjects without losing distinctions that affect finding, and show when no safe match exists | Known resources appear under the right subjects, and wrong ones don't | Tool team |
| **API contract** | The consuming tool (a system, not a teacher) | Interpret, distinguish and relate subjects without guessing, including when they change | A consumer can map correctly from the published contract alone | API team |
| **Implementation** | The API contract, which relies on it | Return subject data that is true to the curriculum source and to the contract | Responses match the source in meaning as well as shape | API and data owners |

The links between levels differ:
- The implementation **realises** the contract.
- The contract **enables** faithful mapping but can't enforce it.
- The mapping **enables** finding.
- Finding **may contribute** to better or quicker lesson planning, which is a separate, unevidenced claim.

## What the evidence supports

| Claim | Status |
|---|---|
| Responses fit the schema | Reported: tests pass |
| Subject values are correct against the source | Unknown: a wrong subject can be schema-valid |
| The contract gives enough meaning to map from | Unknown |
| The tool loses meaning when mapping | Reported; needs traced examples |
| That loss is why teachers can't find resources | Plausible, not shown |
| Fixing it would improve teaching or save time | Not evidenced |

Other possible causes are missing resources, poor tagging, search ranking, stale indexes, access restrictions, or teachers using different terms. If resources are mapped correctly and still can't be found, the mapping explanation fails for those cases.

## Where evidence and changes belong

| Level | Evidence to gather | Change, if the evidence points here |
|---|---|---|
| **Teacher task** | Failed searches: what the teacher wanted, entered and saw, and whether a suitable resource existed | Labels, synonyms, filters or navigation in the tool |
| **Consuming tool** | Source subject, mapped subject, indexed value and displayed value for each failure | Mapping rules; retain the original identifier; flag unmapped or ambiguous subjects rather than forcing a match |
| **API contract** | Whether someone could map the failed cases correctly from the documentation alone | Stable identifiers, definitions, broader/narrower relationships, stage or qualification context, and change rules, **only where missing** |
| **Implementation** | API values compared with the curriculum source | Correct the data or transformation, and add meaning-based tests |
| **Join (jointly owned)** | Real API output passed through the real tool to search results | A shared set of agreed mapping cases, run by both teams when either side changes |

The shared cases should cover:
- **Exact match:** the same subject on both sides.
- **Many-to-one:** Biology, Chemistry and Physics collapsing into Science.
- **One-to-many:** Combined Science relating to several subjects without being identical to any of them.
- **Same label, different meaning:** by stage or qualification.
- **No equivalent, or a renamed or retired subject:** the gap should be visible, not silent.

Someone with curriculum expertise should approve the expected answers. Neither team's code should define them.

## Deciding who changes what

For each failed search, find the first point where meaning is lost:

1. **No suitable resource exists:** content gap.
2. **API value disagrees with the source:** fix the implementation or data.
3. **API value is right, but the contract leaves its meaning ambiguous:** change the contract, then the tool.
4. **Contract is clear, but the tool collapses or mistranslates it:** fix the tool. Changing the API won't help.
5. **Mapping is right, but the resource isn't returned or recognised:** fix search, labels or navigation.

Different failures may land in different places.

## What acceptance should mean

- **API:** a consumer can resolve the agreed cases without undocumented knowledge.
- **Tool:** the agreed cases keep their meaning through to search results, and unmapped subjects are visible.
- **Service:** teachers can find suitable resources in realistic tasks. Only observing teachers can show this.

The first two can both pass while teachers still fail, so neither should be reported as solving the teacher problem.

## Next action

Have both teams trace a handful of real failed searches together, including one involving a broad or combined subject. Three questions remain open:
- Who owns the mapping?
- Who has authority to decide subject equivalence?
- Do other consumers of the API have the same problem? If so, that strengthens the case for a contract change, but doesn't prove it.

If you share the subject part of the API schema, the tool's mapping table and one or two failed searches, I can trace where the meaning is lost.
