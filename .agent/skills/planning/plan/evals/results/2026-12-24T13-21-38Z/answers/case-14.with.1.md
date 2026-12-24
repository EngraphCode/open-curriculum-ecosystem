## Plans that change or are new

**1. `.agent/plans/tiers/delivery-plans/no-waiting-3.md`** (new)
- **Purpose:** Members bring a tool back without waiting at the desk, even after the library has closed.
- **Jobs:** one, the new job, "A member puts a tool back into a locker after closing, and the loan ends there and then".
- **Fields:** written in full, not live, with `place: 2`. It serves the strategic plan `no-waiting` and advances its criterion `#c1`. It has one stage and one pull request, plus an ordering edge to the whole of `no-waiting-1`.
- **Under Intent:** it leaves the checking and mending of returned tools to `no-waiting-2.md`.

**2. `.agent/plans/tiers/work-plans/no-waiting-3-01.md`** (new)
- **Purpose:** A member puts a borrowed tool into a locker after closing, and the loan ends when the locker is shut.
- **Jobs:** it is the new job, for one Implementer, estimated at eight minutes. It serves `no-waiting-3`, whose `stages` and `pull_requests` list its `id`.

**3. `.agent/plans/tiers/delivery-plans/no-waiting-2.md`** (changed)
- **Purpose:** A broken tool is mended before it is lent again.
- **Jobs:** none yet, as before. It stays `named`. Only `place` changes, from 2 to 3; its file name stays.

**4. `.agent/plans/tiers/delivery-plans/no-waiting-1.md`** (one sentence changed)
- **Purpose:** Members collect a tool without waiting at the desk.
- **Jobs:** 01 to 12, unchanged. Under Intent, "Leaves broken tools to the plan that comes next" becomes "Leaves the return of tools to `no-waiting-3.md`, and broken tools to `no-waiting-2.md`", with both names as links.

No plan goes away.

## Reasons

1. `no-waiting-1` already has twelve work plans, the ceiling. Ended ones count, and a short job takes a slot like any other.
2. Hiding the job inside an open work plan would only evade that limit. It is also new work, not a fix.
3. `no-waiting-1` is about collecting a tool. Returning one is a separate result that members can use, so it gets its own delivery plan.
4. The strategic plan allows four delivery plans; this is the third.
5. Only one delivery plan per strategic plan may be live. The Implementer gets the job once `no-waiting-1` has ended and its step back says to continue.
6. The wait should fit the season: 06 is in progress, six jobs are open, and each is limited to ten minutes of implementation, plus reviews.
7. It goes ahead of mending because the members want it this season, and how mending will be done is still open.
8. Locker returns bypass the desk, so a broken tool may go unseen until `no-waiting-2` is done. The meeting should know this.
