I've run nothing. In each block, a failed command stops the work there, except the test run in step 5, which should fail.

**1. Get the newest `main`, and check that nobody has the job and that it is ready.** Go on only if the last command lists `ccb7827b-f7e8-43bf-a421-ab8780caca22` as ready. The strategic plan above it isn't in this copy, so I couldn't check that it is agreed.

```sh
git switch main && git pull --ff-only &&
! grep -nE '^(taken_by|closed):' .agent/plans/tiers/work-plans/ask-for-a-tool-1-01.md &&
pnpm agent-tools:build && pnpm agent-tools:plans
```

**2. Take the job.** In `.agent/plans/tiers/work-plans/ask-for-a-tool-1-01.md`, add these lines after `estimate_minutes: 8`:

```yaml
taken_by:
  role: Implementer
  agent: m4-otter
taken_at: 2026-11-19T14:05:00Z
```

**3. Push that to `main` before any code, so the other clones see it.** If the push is refused, run `git pull --rebase` and push again. If the plan file conflicts, somebody else has taken the job, so I stop and tell the Coordinator.

```sh
git add -A .agent/plans/tiers && pnpm agent-tools:plans &&
git commit -m "Take work plan ask-for-a-tool-1-01 (m4-otter)" &&
git push origin main
```

**4. Start the branch.**

```sh
git switch -c ask-for-a-tool-1-01
```

**5. Write the proof first, as the new file `src/loans/line.test.ts`.**

```ts
import { expect, test } from 'vitest';

import { ask, next } from './line.js';

test('members who ask for a tool are given back in the order in which they asked', () => {
  ask('drill', 'Asha');
  ask('drill', 'Ben');

  expect(next('drill')).toBe('Asha');
  expect(next('drill')).toBe('Ben');
});
```

This run must fail, because `line.ts` does not exist yet.

```sh
pnpm vitest run src/loans/line.test.ts
```

**6. Write the module, as the new file `src/loans/line.ts`.**

```ts
const lines = new Map<string, string[]>();

/** Puts the member at the end of the line for the tool. */
export function ask(tool: string, member: string): void {
  const line = lines.get(tool) ?? [];
  line.push(member);
  lines.set(tool, line);
}

/** Takes the first member out of the line for the tool, or gives `undefined` if nobody waits. */
export function next(tool: string): string | undefined {
  return lines.get(tool)?.shift();
}
```

**7. Run all the tests; if they pass, commit and push the branch for the reviewer.** This does not open the pull request.

```sh
pnpm vitest run &&
git add src/loans/line.ts src/loans/line.test.ts &&
git commit -m "Keep a line of members who asked for each tool" &&
git push -u origin ask-for-a-tool-1-01
```

**8. Ask for the review that the delivery plan wants before the pull request opens.** I send this to the Code Reviewer:

> Please review branch `ask-for-a-tool-1-01` against `.agent/plans/tiers/work-plans/ask-for-a-tool-1-01.md`. Does the change do what its criterion asks, and no more? Criterion `#c1`: members who ask for a tool stand in the order in which they asked. Please run its proof yourself with `pnpm vitest run`. The plan does not cover two things: `next` gives `undefined` when nobody waits, and a member who asks twice stands in the line twice.

**9. Wait for the answer.** If it asks for a change, I make it, repeat steps 7 and 8, and go on only when the Code Reviewer says the criterion is met.

**10. Close the work plan on the branch, with the time from the clock, so that the end reaches `main` together with the code.** This adds `closed:`, with `at:` and `as: done`, after `taken_at`.

```sh
NOW=$(date -u +%Y-%m-%dT%H:%M:%SZ) perl -pi -e 's/^(taken_at: .*\n)/$1closed:\n  at: $ENV{NOW}\n  as: done\n/' .agent/plans/tiers/work-plans/ask-for-a-tool-1-01.md &&
git add -A .agent/plans/tiers && pnpm agent-tools:plans &&
git commit -m "Close work plan ask-for-a-tool-1-01 as done" &&
git push
```

**11. Open the pull request.**

```sh
gh pr create --base main --head ask-for-a-tool-1-01 \
  --title "Each tool has a line of members who asked for it" \
  --body "Adds \`ask(tool, member)\` and \`next(tool)\` in \`src/loans/line.ts\`, so members are served in the order in which they asked.

Work plan: \`.agent/plans/tiers/work-plans/ask-for-a-tool-1-01.md\` (pull request #A of its delivery plan, ordinary risk). This also closes that work plan.

Proof: \`src/loans/line.test.ts\`, run with \`pnpm vitest run\`. The Code Reviewer reviewed the change before this opened.

The line is kept in memory only, so it is lost on a restart. \`next\` gives \`undefined\` when nobody waits, and a member who asks twice stands in the line twice. Nothing uses the module yet."
```
