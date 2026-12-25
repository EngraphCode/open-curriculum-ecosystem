The working directory has no API, consumer code or research, so this rests only on your account. The subject examples are hypothetical.

## Short answer

The value is that **a teacher can find a suitable resource using the subject terms they work with**. The reported break is in the consuming tool's subject mapping, so start there. Before assigning the fix, check whether the contract gives the tool enough information to map correctly. If it doesn't, both sides need to change.

The passing schema tests show that responses have the right shape. They don't show that the meaning is documented, that the tool preserves it, or that teachers find anything.

## Use value at each level

| Level | User and intended use | What must hold | Evidence that would show it | Who can change it |
|---|---|---|---|---|
| **Teacher task** | A teacher preparing a lesson finds a suitable resource for their subject and pupils, or can tell that none exists | Their terms lead to the right resources, and "none exists" is distinguishable from "we couldn't map this" | Teachers attempting real finding tasks, plus failed searches and support reports | Teacher-facing product owner; the API team can only influence it |
| **Consuming tool** | The tool turns API subjects into its own navigation, filters and search | Distinctions that matter for finding survive; unmapped or ambiguous subjects are visible, not silently dropped or guessed | Real API records traced through the mapping to search results | Consumer team |
| **API contract** | The named tool interprets and maps subjects without guessing | Stable identifiers, defined meanings, stated relationships (such as broader/narrower), and rules for versions, changes and unknown values | The consumer team maps correctly from the published contract alone; contract examples cover hard cases | API team, agreed with the consumer |
| **Implementation** | The API serves what the contract promises | Source meaning survives storage, transformation and serialisation | Source records compared with responses, alongside the existing schema tests | API team; curriculum data owner for source errors |

Each level relies on the one below, but success below doesn't prove success above.

## Finding where meaning is lost

Take a few subjects teachers report failing to find, and follow each through the whole chain:

**curriculum source → API response → tool's mapping → tool's index or filter → teacher's results**

For example, suppose "Combined science" becomes "Science", or is dropped because the tool has no match. The first point where a needed distinction disappears shows where to look:

| What you find | Where the change belongs |
|---|---|
| Source is wrong or ambiguous | Curriculum data |
| Source is right, but the response is wrong | API implementation |
| Response has the right values, but their meaning or relationships are undefined | API contract, then the consumer's mapping |
| Contract is sufficient, but the tool flattens, guesses or drops values | Consumer mapping, and its tests |
| Mapping is right, but resources still don't appear | Consumer indexing, filtering or ranking |
| Resources appear, but teachers don't recognise or choose them | Labels, navigation or search design |
| No suitable resource exists | Content coverage |

There may be more than one cause. If the tool's subject model is deliberately coarser, agree which distinctions may be lost and who owns that decision.

## Evidence to add

1. **Shared mapping examples:** source subject, intended meaning, expected mapping and expected findability. Include one-to-many, no-equivalent, renamed and unknown subjects. The curriculum owner should confirm the meanings, and both teams should run the examples.
2. **An integration check using the real consumer:** a simulated consumer can't show that the real mapping works.
3. **Teacher finding tasks:** these test whether correct mapping actually solves the problem.

Keep the schema tests, but don't stretch their claim.

## What is known and still open

- **Reported:** schema tests pass, teachers cannot find resources, and the tool loses meaning in mapping.
- **Not yet shown:** that mapping is the only or main cause, that the contract is sufficient, or that fixing the mapping will improve finding.
- **What would change this view:** failing searches where the mapping is correct. That would point to search, labelling or coverage.

**Next step:** trace one reported failure with both teams present, and ask at the mapping step: *could the consumer have known the right answer from the contract?* If yes, fix the consumer. If no, fix the contract and then the consumer. Either way, close the issue only when teachers can complete the finding task.

If you share the subject schema, mapping code and one failing example, I can trace the data and code parts of that chain.
