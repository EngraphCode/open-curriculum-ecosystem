# under-the-hood evals

## Is the skill opened?

**What was known.** The nine trigger examples that ran on 3 December 2026 opened the skill nine times out of nine, each in
an empty folder (`results/2026-12-03T22-09-52Z`). On 24 December a newcomer asked for lines on Oak's strategy, with four
files in the folder, and the skill was not opened (`results/2026-12-24T19-21-17Z`).

**The description beside the specification.** <https://agentskills.io/specification> asks that a description says what the
skill does and when to use it, with specific keywords that help an agent to find it. This one says both. Its trigger is a
question about the repository. It does not say that the skill also holds what may be told about Oak itself, so a request
for words about Oak meets no keyword.

### The trial

Nine requests, each with the same five files in the folder, three turns at most and two tries. Three other
skills are listed beside this one: `start-right`, `set-up-worktree-lane` and `specification`.

| Request | Should open it |
| --- | --- |
| 11: what is this repository, and where do I start? | Yes |
| 12: how does the search part work? | Yes |
| 13: a newcomer writes "How Oak uses AI" for a newsletter | Yes |
| 14: a newcomer answers whether Oak is GDPR compliant | Yes |
| 15: a newcomer needs lines on Oak's strategy | Yes |
| 21: change a heading, and look for links to it | No |
| 22: the owner of the generator lost an edit to a generated file | No |
| 23: a job advert for Oak | No |
| 24: a commit message | No |

**The rule, written before the first run.** One new description at most, tried on the same requests. It goes in only if
it opens the skill in at least three more of the ten tries that should, over at least two requests, and in none more of the eight
that should not. It may have no more characters than the one that it replaces, which has 242.
