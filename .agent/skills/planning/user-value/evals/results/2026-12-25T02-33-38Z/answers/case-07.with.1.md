**The value breaks where the API meets the consuming tool.** The first change probably belongs in the tool's subject mapping. The API contract needs to change only if it doesn't give the tool enough to map correctly. One traced failing search should settle which.

I had no schema, mapping code or teacher evidence to read because the workspace is empty. I've taken your account as reported, and the examples below are illustrative.

## Intended use value at each level

| Level | User and use | Useful when | Current evidence |
|---|---|---|---|
| **Teacher task** | A teacher preparing a lesson finds resources that fit their subject, stage and topic, in terms they recognise. | They find a suitable resource, or can tell that none exists. | Failure reported; how often, for whom and in which subjects is unknown. |
| **Consuming tool** | The tool turns the provider's subjects into its own categories so teachers can search and filter. | Distinctions that matter to the teacher survive. Unmapped or ambiguous subjects are visible, not silently dropped or merged. | Meaning reported lost; the mechanism is unknown. |
| **API contract** | The consuming tool (a system user) relies on the subject data to map correctly without guessing. | Identifiers are stable, and definitions, relationships and changes are explicit. | Schema tests show the data's shape, not that its meaning is sufficient or understood. |
| **Implementation** | The API code supports the contract, and the mapping code supports the tool's search. | Each source subject gives the intended result, including awkward cases. | API: schema tests pass. Mapping: no evidence supplied. |

Each level relies on the one below, but none proves the one above. A correct mapping could still leave teachers stuck because of poor search, unfamiliar labels or missing resources.

## Where evidence and changes belong

| If you find | Change belongs in | Likely owner |
|---|---|---|
| The API supplies the distinction, but the tool drops or merges it | Mapping code or table | Tool team |
| The tool's categories can't hold the distinction (e.g. "Combined science" forced into "Biology") | The tool's subject model, or a one-to-many mapping | Tool team |
| The distinction is missing, undocumented or unstable in the API | Contract: definitions, relationships, identifiers, change policy | API team |
| The contract is clear, but the API returns the wrong subject | API code or source data | API team |
| Both sides are reasonable but mean different things by a subject | An agreed mapping with a named maintainer | Joint, with curriculum expertise |
| The mapping is right and teachers still fail | Search, labels, filters or resource coverage | Tool or content team |

The API team controls the contract and its data. It can only influence the tool's mapping through documentation, examples and shared tests. Until this is fixed, teachers bear the cost: a silent mapping failure looks to them like "no resources exist".

## Checks that would show the value

1. **Contract:** can someone map each subject correctly using only the published contract? Any guess marks a contract gap.
2. **Mapping:** do agreed subject examples keep their meaning in the real tool? Include one-to-many, renamed, unknown and stage-specific subjects. Someone with curriculum knowledge should set the expected answers.
3. **Joined-up:** does a known resource in the live API appear under the right subject in the real tool? A mocked API or tool can't show this.
4. **Teacher:** can teachers find suitable resources for their own planning tasks? Only this check shows that the teacher's need is met.

Keep the schema tests, but report them as "the response has the agreed shape", not "the API is useful" or "teachers can find resources".

## Next step

Take one real failed search where a suitable resource is known to exist, and follow its subject through:

**source data → API response → mapping → tool's index → search result**

The first point where the meaning changes or disappears shows where to start. Repeat with a few different subjects before generalising, as there may be more than one cause.

- **Lost after the API response:** fix the tool first, and leave the contract alone unless the tool had to guess.
- **Already missing from the response:** the API team needs to act, and the tool may need to change too.
- **Intact all the way through:** the mapping diagnosis is wrong for that case, so look at search, labels and coverage.

If you share the subject part of the schema, the mapping table or code, and one failing example, I can do this trace with you.
