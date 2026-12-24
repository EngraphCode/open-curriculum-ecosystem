I've made the step back that ends `no-waiting-2`: its criterion is met, it counts as an advance, and the two remaining plans swap turns. **Members now book from the list before shelves G to K are recorded.** I haven't run the plans check, because I can't run anything here.

## Files

No file is new and none goes away. Four change, and every line not shown stays as it is.

**`.agent/plans/tiers/delivery-plans/no-waiting-2.md`** (front matter, line 5)

```yaml
state: done
```

**`.agent/plans/tiers/strategic-plans/no-waiting.md`** (one line added at the end of "Settled here", after the `no-waiting-1` line)

```markdown
- After `no-waiting-2`, on 19 November 2026: an advance. No member does anything new yet, but the work showed something that changes what is done next. Nine loans in ten of the last two years were of the same 40 tools, all on shelf A, and these have their record now. So `no-waiting-4`, the page on which members book, comes next, and `no-waiting-3`, the records of shelves G to K, comes after it: members need not wait for 180 more records to book the tools they borrow most. The bet goes on, with its criterion and its appetite as they were. The figures are in [what `no-waiting-2` brought](../../../../docs/after-no-waiting-2.md).
```

**`.agent/plans/tiers/delivery-plans/no-waiting-4.md`** (line 6, the summary on line 14, and the Intent on line 18)

```yaml
place: 3
```

```markdown
Members will book a tool from the list on the website. They now ask at the desk. The list holds the 420 tools on shelves A to F, among them the 40 that are borrowed most. How the page will look is still open.
```

```markdown
Takes on the page on which members book, for all tools in the list, those added later included. Leaves the records of shelves G to K to the plan after it, and payments to others.
```

**`.agent/plans/tiers/delivery-plans/no-waiting-3.md`** (line 6 and the Intent on line 18)

```yaml
place: 4
```

```markdown
Takes on the records of shelves G to K. Leaves the page on which members book to the plan before it.
```

Some things stay as they are on purpose:
- **File names:** the number in a file name is part of the name. Only `place` gives the turn.
- **State of both later plans:** they stay `named` in this commit.
- **The strategic criterion:** it stays `accepted: false`, because no tool can be booked yet.

## Commit message

```text
docs(plans): end no-waiting-2 as done, and put booking next

The Reviewer, who built none of it, found the criterion met: fifty
records were compared with the tool and its card, and all were right.
420 of the 600 tools now have their record.

It is an advance, by what it showed: nine loans in ten were of the same
40 tools, all on shelf A, which are now recorded. So the booking page
(no-waiting-4) takes place 3, and the records of shelves G to K
(no-waiting-3) take place 4. Both stay named.

The strategic plan's criterion and appetite are unchanged.
```

## Who does what next

1. **Whoever carries this out** makes the edits and stages everything under `.agent/plans/tiers/`. They then run `pnpm agent-tools:plans`, mend any error, read the warnings and commit.
2. **The Reviewer** answers the strategic plan's own review question, "Is the bet still a good one?", which is due after each delivery plan. The page of 18 November doesn't answer it. One fact to weigh is that 310 of the 600 tools were not lent once in two years.
3. **I, the Coordinator,** write `no-waiting-4` in full once that review supports going on, with its first work plans. I settle there how the page will look. It goes live only after that, and `no-waiting-3` waits its turn.
4. **The owner** has nothing to decide now. I'll tell them that the order changed and why. If the Reviewer doubts that all 600 tools need to be bookable, that goes to the owner, who agreed the plan.
