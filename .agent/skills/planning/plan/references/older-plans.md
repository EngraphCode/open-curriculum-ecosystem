# Plan: an older plan, in a `*.plan.md` node

Part of [the `plan` skill](../SKILL-CANONICAL.md). Read this when the plan is an older node: a `*.plan.md` file that holds a strategic plan, a delivery plan or a runbook. It takes the place of the skill's steps 3, 6 and 7, and says how a node ends. The rest of the skill holds here too.

## Make the file

Two texts say what the node must hold, and this page does not repeat them:

- `.agent/plans/plan-node-schema.md`: each field, what `status` means, and the stamp;
- `.agent/plans/templates/README.md`: one template for each type. Copy it, fill it in, and take its guidance out.

A strategic node lives in `.agent/plans/strategic/`, a delivery node in `delivery/` there, and a runbook in `runbooks/`. Its type never changes, and its file does not move while it is live.

The estate validator checks the node when you push, and in CI. The plans command does not read it. The skill's last part has the command that runs the validator alone.

What they leave unsaid:

- **A delivery node is one step of a lane, never the lane.** A lane is all the work that one Coordinator holds together. A step that designs the whole lane writes a node for each step, and does not take them in.
- **A delivery node has no work plans.** It lists any slices of its work in its own body, as Todos.
- **A non-trivial strategic node or runbook** says its end goal, its mechanism and its means in the parts that its template gives, with no section added. A strategic node has no list of work items.
- **For each `beneficial` dependency,** the body states the least that can ship without it.
- **A decision that the owner still has to make** is a sentence in the body that names it. Look first for the ruling, the record or the lens that settles it already: where there is one, the node says how it is carried out.
- **A node for a fresh session holds all that the session needs:** the mechanism, the exact files, the tests, the order and the proofs. That session has nothing else of what you know.
- **A row in a decision log is only a note.** The decision's home is a decision record, written before the node cites it.
- **What would go to a ticket** goes where `ticket-management` says.

## Have it ratified

The node governs no work until it carries the whole stamp, and only the owner's word gives that. A stamp on a delivery node alone starts nothing: its strategic plan must be agreed too. There are two exceptions:

- **Upkeep that needs no yes of its own** needs no stamp, once the owner has agreed to its strategic plan. [The page on upkeep](upkeep.md#in-an-older-node) says which work that is, and what its pull request says.
- **A node that a ratified one names:** where a ratified strategic node names the delivery node and leaves its writing to the Implementer at pickup, the delivery node's own stamp holds nothing up: to wait for it would ask the owner twice. This holds only where the ratified node, or the design it serves, fixes the mechanism. A node that would choose one goes to the owner for ratification before the build.

**Many items that belong to one decision** may go on one card, which asks one yes to them all and says what that yes covers. The items stand in the node, and the owner is given no list to work through. An item that needs a decision of its own gets a card of its own.

## Change it

- **A ruling, or any decision that changes the node,** goes into it by step 8 of the skill. What rested on the old answer may stand under what is out of scope, the criteria, the mechanism and the risks.
- **A change of scope** makes a ratified node a `sketch` again until the owner ratifies it anew. A smaller one is made in place, with a dated note. A runbook whose procedure changes is a `sketch` again until the owner ratifies it.

## Take it up

**How far the work has come is never a field of the node.** That belongs to the ticket which `tickets` names, where there is one. Where there is none, the merged pull requests and each criterion, proved again, show it.

Before you build, read every row of the node's `## Review dispositions`, and settle each one: they are review findings that were sent here instead of being mended. No such section means that there are none. Whoever adds a row gives the date, the pull request, the finding in one line, and why it was sent here.

## End it

1. Prove each criterion by the proof that it names. Where the node has the section "What this change makes untrue", run its search again: only dated history may be left.
2. **Turn each link to the file into plain text that names it,** before the commit that moves it. The check on links refuses a link into the archive.
3. **Move the file to the `archive/` folder with `status: archived`,** and correct in the same commit each count that an index or a page gives of the live nodes. Write down in the node how it ended: its criteria proven, or for a sketch that was given up, a line that says so and why.
4. Put what the work taught into the field notes (`field-notes`), from which `graduate` takes it to a lasting home.

**A ratified node that is given up:** put its end to the owner, who ratified it. Once the owner agrees, end it by steps 2 to 4, with a line that says who decided and why. The schema has no status for this case alone: use `archived`, and make none up.

**A node that another replaces** keeps its place. It gets `status: superseded`, names its successor in `superseded_by`, and says what became of its work.

**A tested boundary may end in a loss.** Where a family of nodes tests whether something should be taken apart, a dated `FAIL` with its evidence, which leaves the thing whole and creates no empty workspace, is a success. It is recorded as one, and is not unfinished work.

## Where the older form and the framework differ

Each uses its own terms, and a node that meets one of the framework's says so. Never rename one thing as another.

| Term           | In a `*.plan.md` node                               | Under `tiers/`                                   |
| -------------- | --------------------------------------------------- | ------------------------------------------------ |
| Strategic plan | Long-lived, and serves a published strategic choice | Can be finished, and serves an initiative        |
| Delivery plan  | One step of a lane                                  | Steers a set of work plans                       |
| Types it lacks | An initiative, a theme, a work plan and a job card  | A runbook                                        |
| Order          | `depends_on`                                        | `p:waitsFor`, on a delivery plan and a work plan |
| Agreement      | The stamp                                           | `p:hasAgreement`                                 |
| Ending         | Moved to `archive/`                                 | Stays where it is                                |

`PDR-121-planning-vocabulary.md` defines the older words: plan (strategic or executable), thread, arc, programme, phase, workstream, cycle and the lifecycle states. For a plan under `tiers/`, it puts the framework's tiers and states in place of strategic, executable, phase, workstream and the lifecycle states.
