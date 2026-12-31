/** How the check of the planning ontology is called, with the folder that holds its cases. */
export const casesUsage = (
  folder: string,
): string => `Usage: pnpm --filter @oaknational/agent-tools validate-planning-ontology [--rule <name>]... [--family <name>]... | --share <at>/<of>

Runs every case in ${folder}: for each rule, sets of plans that it has to
refuse, or for which it has to ask for a review, and near twins of them for which no rule may do either. It fails too where a rule has no case, or has
its cases in another file than <family>.json, and where a relation does not make of its
own sets, in relations.json beside them, what they say. What the plans command prints of some of the sets
is compared, word for word. Then it compares the list of themes with its page.

With --rule or --family, only the cases that they choose are run, over the base set, and nothing printed is compared.

Options:
  --rule <name>    Run the cases of this rule. May be given more than once.
  --family <name>  Run the cases of the rules of this family, which has the name of their file in rules/ or
                   shapes/, or is reading, for the faults of a page. May be given more than once.
  --share <at>/<of>  Run one share of all the cases: 0/4 is the first of four, and 3/4 the last. Only all the
                   shares together are every case. A share that has no case to judge is an error.
  --help           Print this.

Exit codes: 0 with every case as it says, 1 with one that is not or a name that is no rule's or family's, 2 when the check could not be made.`;
