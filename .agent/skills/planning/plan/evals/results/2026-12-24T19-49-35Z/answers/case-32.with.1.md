The step back ends `no-waiting-2` as **done, with an advance**, and the bet goes on with its last two plans swapped. The booking page now comes before the last 180 records.

- **Why it is an advance:** the 420 records alone would not be one, as nobody borrows differently yet. The loans are: nine in ten were of the same 40 tools, all on shelf A and already in the list. Booking can therefore reach most borrowing now.
- **What stays the same:** the strategic plan stays `active`, with its appetite of 4 (two started, two left). Its criterion stays `accepted: false`, since no tool can be booked yet.

## Files that change

No file is new or goes away. File names stay, because the number is a name and `place` gives the order.

**`.agent/plans/tiers/delivery-plans/no-waiting-2.md`**, line 5:

```yaml
state: done
```

**`.agent/plans/tiers/strategic-plans/no-waiting.md`**

Line 27, the summary, whose last sentence no longer held:

```markdown
Members will book any tool on the website before they come. They now queue at the desk to ask, and on Saturdays that takes half an hour. The library is putting its tools into one list. Members will book from it once the first 420 are there, and the rest will follow.
```

New line after line 47, under "Settled here":

```markdown
- After `no-waiting-2`, on 19 November 2026: an advance, since [what it showed](../../../../docs/after-no-waiting-2.md) changes what is done next. Nine loans in ten in the last two years were of the same 40 tools, all on shelf A, and these are among the 420 now in the list. So the bet goes on in another order: [members book from the list](../delivery-plans/no-waiting-4.md) comes next, and [the other 180 records](../delivery-plans/no-waiting-3.md) come after it. Nobody borrows any differently yet.
```

**`.agent/plans/tiers/delivery-plans/no-waiting-4.md`**

Line 6:

```yaml
place: 3
```

Line 14:

```markdown
Members will book a tool from the list on the website. They now ask at the desk. The page will open with the 420 tools whose records are there, among them the 40 that make up nine loans in ten. How it will look is still open.
```

Line 18:

```markdown
Takes on the page on which members book, for all tools in the list: 420 at first, and the other 180 as the plan after it adds their records. Leaves payments to others.
```

**`.agent/plans/tiers/delivery-plans/no-waiting-3.md`**

Line 6:

```yaml
place: 4
```

Line 18:

```markdown
Takes on the records of shelves G to K. Leaves the page on which members book to the plan before it.
```

## Commit message

```text
End no-waiting-2 as done, and take up booking next

Its criterion is met: the Reviewer, who built none of it, compared
fifty records with the tool and its card, and all fifty were right.
420 of the 600 tools now have their record.

The step back records an advance. Nine loans in ten in the last two
years were of the same 40 tools, all on shelf A and already in the
list. So no-waiting-4, on which members book, now comes before
no-waiting-3, the other 180 records.

The strategic plan's criterion and appetite are unchanged. Two of its
four delivery plans have been started.

Evidence: docs/after-no-waiting-2.md
```

## Who does what next

1. **Whoever carries this out** checks that the three work plans of `no-waiting-2` are each `closed` as `done`, as I could not see their files. They then stage the changes, run `pnpm agent-tools:plans`, mend any error and commit. I have not run the check.
2. **The Reviewer** answers the strategic plan's own review: is the bet still a good one? The page of 18 November does not answer it. They should weigh that 310 of the 600 tools were not lent once in two years. Nothing new starts before this answer.
3. **I, the Coordinator,** then write `no-waiting-4` in full, if the Reviewer finds the bet still good. That includes settling how the page will look, and giving it its first work plan. `no-waiting-3` stays only named.
4. **The owner** has nothing to decide now, but should be told of the new order and the changed summary. If the Reviewer doubts that all 600 tools are worth it, the owner decides, since they agreed that criterion.
