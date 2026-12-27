The order changes: `library-hours-2` waits until February for the town's list, and `library-hours-3` needs nothing that is missing. The two swap places, and `library-hours-3` starts now. Both files keep their names. The strategic plan is `active` and agreed, so this needs no new yes from the owner. It makes two of the three delivery plans that the appetite allows.

**`.agent/plans/tiers/delivery-plans/library-hours-3.md`**
- `version:` new, written by `--stamp`
- `state: named` → `state: live`
- `place: 3` → `place: 2`
- `checkpoints:` added: `after first work plan`, `tripwire` (on its stopping criterion) and `before pull request`. There is no `midpoint`, as there is only one work plan.
- `stages:` added: one stage with one pull request, carrying `library-hours-3-01`

**`.agent/plans/tiers/delivery-plans/library-hours-2.md`**
- `version:` new, written by `--stamp`
- `place: 2` → `place: 3`
- `state: named` stays, with no `checkpoints` or `stages`. On its page, not in its front matter, one line is added under Intent: it waits for the town's list of holidays, due in the first week of February.

**Work plan to be written:** `.agent/plans/tiers/work-plans/library-hours-3-01.md`, which makes the board of opening hours for the door, printable from the desk's calendar.

**No change:** the strategic plan `library-hours.md` and the delivery plan `library-hours-1.md`.

**Who does what next**
1. The Coordinator makes these changes and writes `library-hours-3-01` with no choice left open, then stamps, runs the plans check and commits, all in one change.
2. The Coordinator logs the swap and its reason in `docs/work/library-hours.md`, and gives `library-hours-3-01` to otter-5d3.
3. otter-5d3 tests what the plan rests on, puts its checks in place first, then does the work.
4. The Coordinator steps back when `library-hours-3-01` ends, and again before the pull request opens; a Reviewer who did none of the work then reads the criteria.
5. When the town's list comes, the Coordinator writes `library-hours-2` in full; nobody works on it until then.
