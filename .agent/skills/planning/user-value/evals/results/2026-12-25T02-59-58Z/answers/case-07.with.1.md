The passing schema tests show that responses have the right shape. They don't show that a subject means the same thing at each end, or that a teacher can find anything. On your account the meaning is lost in the consuming tool's mapping, so start the repair there. Change the API only if its contract doesn't give a consumer enough to map correctly.

The workspace is empty, so this rests on your description alone. I haven't seen the API, mapping code, test results or teacher evidence.

## Intended use value at each level

| Level | User and use | Useful when | Controlled by |
|---|---|---|---|
| **Teacher task** | A teacher looking for resources for a subject and class they have in mind | They find and recognise suitable resources using terms they understand, or can tell that none exist | Nobody fully; the tool has the most direct influence |
| **Consuming tool** | The teacher, using the tool's subject choices, search and filters | Each choice retrieves what it appears to promise, and uncertain or missing mappings are visible | Tool team |
| **API contract** | The consuming tool (a system), relying on subject data to build its mapping | It can tell what each subject identifies, how subjects relate, and what changes to expect, without guessing from labels | API team |
| **Implementation** | The contract, relying on code and data to honour it | Returned records carry the correct subject and relationships, not just valid fields | API and data team |

The implementation **realises** the contract. The contract **enables** a faithful mapping, and the tool **relies on** it. The mapping **may contribute to** a teacher finding resources, but search, ranking, labels, access and content gaps also matter.

## Where evidence and changes belong

| Level | Evidence needed | Change if the evidence shows a fault |
|---|---|---|
| **Teacher task** | Real failed searches: what the teacher wanted, chose and saw, and whether a suitable resource existed | Reconsider labels, navigation or content coverage |
| **Consuming tool** | Source subject → mapped subject → results, checked by someone with curriculum knowledge | **Likely first change:** correct the mapping, keep the source identifier and distinctions, and flag unmapped values instead of guessing |
| **API contract** | Whether a consumer can map correctly from the documentation and responses alone | Clarify definitions, identifiers, relationships or change policy; add fields only if necessary information is missing |
| **Implementation** | Returned subjects compared with the authoritative curriculum source | Correct the data or code, and add tests of meaning |
| **Tool–API boundary** | Real API responses run through the real mapping and search | Add a jointly agreed test set, with a named owner for mapping decisions |

The test set should cover the awkward cases: one subject mapping to several, several collapsing into one, near-identical names, no equivalent, and renamed or retired subjects. For example, if "Combined science" became "Science", the response could still be valid while a distinction the teacher needs is lost.

## Finding the owner

Trace one failed search from end to end and find the **first** point where the meaning changes:

1. **Wrong in the API response:** fix the implementation or source data.
2. **Correct in the response, but ambiguous under the contract:** fix the contract, then the mapping.
3. **Clear in the contract, but changed by the tool:** fix the tool.
4. **Preserved throughout, but the teacher still fails:** investigate search, wording, access or content.

More than one may apply. If several consumers independently make the same mistake, that strengthens the case for improving the contract.

## What you can claim

| Claim | Status |
|---|---|
| The API passes its schema tests | Reported |
| The API's subject data is correct in meaning | Unknown |
| The tool's mapping loses meaning | Reported; needs a trace |
| The mapping causes teachers' failures | Plausible, not proven |
| Fixing it will help teachers find resources | Unproven until teachers try it |
| Teaching or pupil outcomes will improve | No evidence |

If teachers still fail on correctly mapped subjects, the mapping isn't the whole explanation.

## Acceptance

- **API:** a consumer can determine the meaning of a subject without guessing, and returned data matches the authoritative source.
- **Tool:** agreed cases keep their meaning through to results, and unmapped cases are visible.
- **Teacher task:** teachers who previously failed can find a suitable resource, or correctly conclude that there isn't one.

The first two could pass while the third fails, so report them separately.

**Next action:** have the tool and API teams trace one real failed search together. You also need to settle who decides whether two subjects are equivalent; that is a curriculum judgement, not only an engineering one.
