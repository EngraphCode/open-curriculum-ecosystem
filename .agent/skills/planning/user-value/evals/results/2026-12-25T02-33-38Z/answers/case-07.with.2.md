**The use value breaks where the consuming tool turns API subjects into its own subjects.** Start the investigation and probably the first fix there. The API contract needs changing only if the tool could not have preserved the meaning from what the API provides.

I found no project files in this workspace, so this rests on your account. I haven't seen the mapping, the contract or any teacher evidence.

## Intended use value at each level

| Level | User | Intended use value | Holds when | Current evidence |
|---|---|---|---|---|
| **Teacher task** | A teacher looking for resources for a particular class | Find resources that fit the subject and stage they teach, and recognise them as suitable, without knowing how the data is organised | Teachers find a suitable resource, or can tell that none exists | Failure reported; frequency, subjects and routes unknown |
| **Consuming tool** | Teachers directly; the tool is itself the API's user | Turn API subjects into navigation, search and filters without merging, dropping or relabelling distinctions teachers rely on | Each source subject maps to an equivalent, or the mismatch is explicit and handled | Mapping reported as losing meaning; exact losses unknown |
| **API contract** | The consuming tool, as a named system | Interpret and map subjects correctly without guessing | Identity, definitions, relationships, scope and changes are clear enough to map from | Schema tests show the shape is valid, not that the meaning is sufficient |
| **Implementation** | The API contract, and maintainers of both systems | Deliver the promised meaning faithfully, from source data to response and from response to the tool's index | Values match the curriculum source, and the tool's code follows the agreed mapping | Schema conformance only; semantic accuracy unknown |

The API provider controls the contract and its data. It can only influence the tool's mapping and the teacher's success.

## Where the meaning could be lost

Trace one failed search from end to end. For example (illustrative, not from your data), "Combined science" might be mapped to "Science", losing a distinction the teacher needs.

| What the trace shows | Where the change belongs |
|---|---|
| Source data is wrong or ambiguous | Curriculum data owner |
| Source is right, but the API response is wrong | API implementation |
| Response is right, but its meaning is undocumented or a needed distinction is missing | API contract, then its implementation |
| Contract is sufficient, but the tool collapses or guesses | Tool's mapping |
| The tool's subject model cannot hold the distinction | Tool's data model, or an explicit rule for unmappable subjects |
| Mapping is right, but teachers still fail | Tool's search, labels, filters or ranking, or missing content |

More than one row may apply. If several consumers have to guess in the same way, that strengthens the case for a contract change.

## Where evidence belongs

- **API:** keep the schema tests. Add checks of subject meaning against the curriculum source.
- **Boundary:** this is the main gap. Run real API responses through the real tool mapping, with expected results agreed by someone with curriculum knowledge. Cover one-to-many, many-to-one, unmapped, renamed and new subjects. A mocked consumer won't prove this.
- **Tool:** check that a known resource can be found under the right subject and isn't misleadingly listed under others.
- **Teacher:** observe teachers doing real finding tasks. Record success, wrong choices and giving up. Search counts or clicks alone don't show success.

Each check supports only its own level: a correct mapping doesn't prove teachers can find resources, and finding them doesn't prove better teaching.

## Proposed changes

1. **Tool team: mapping (first candidate).** Make the mapping explicit and versioned. Preserve the original subject identifier, and surface unmapped subjects instead of silently dropping them or forcing a match.
2. **Both teams, with a curriculum owner: meaning.** Agree which subject distinctions must survive, who approves mappings, and who responds when subjects change.
3. **API team: contract (conditional).** If the trace shows a gap, add the missing definitions, stable identifiers, relationships or change notices. Avoid adding one tool's categories to a general API without evidence of wider need.
4. **Tool team: finding experience (conditional).** Change search or labels if teachers still fail once the mapping is correct.

**Shared acceptance statement:** *For the agreed subjects, a teacher using the real tool can find suitable existing resources, and every subject distinction they rely on is either preserved from the source or visibly flagged as unmapped.*

## Next step

Take one known resource that a teacher could not find and compare its subject at five points: **curriculum source → API response → tool mapping → tool index → what the teacher sees**. The first point where the meaning changes shows where to fix that case. If it never changes, the mapping explanation is wrong for that case, so look at search, labels or the teacher's route instead. Repeat with a few different subjects before treating the cause as general.

If you share the mapping code, the API's subject schema and one failed example, I can do the source-to-index part of that trace.
