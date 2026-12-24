I'm taking work plan 1, "Each tool has a line of members who asked for it". It has no edges and nobody has taken it. Work plan 2 waits for its `ask` and `next`. The claim is pushed before any code, because other Implementers work in their own clones.

1. **Command:** get the latest state and confirm the plan is still free.
   ```sh
   git switch main && git pull --ff-only origin main
   grep -nE '^(taken_by|taken_at|closed):' .agent/plans/tiers/work-plans/ask-for-a-tool-1-01.md
   ```
   The `grep` must print nothing. If it prints a line, stop and tell the Coordinator.

2. **File:** `.agent/plans/tiers/work-plans/ask-for-a-tool-1-01.md`. Directly after `estimate_minutes: 8`, before the closing `---`, add:
   ```yaml
   taken_by:
     role: Implementer
     agent: m4-otter
   taken_at: 2026-11-19T14:05:00Z
   ```

3. **Command:** stage the claim and check the plans.
   ```sh
   git add .agent/plans/tiers/
   pnpm agent-tools:plans
   ```
   Go on only if it reports no errors and nothing that holds this plan back. The strategic plan above it, where the owner's agreement should be, is not in my partial copy, so I could not check that by reading. If the check fails or can't run, stop and tell the Coordinator.

4. **Command:** commit the claim alone and push it to the shared `main`.
   ```sh
   git commit -m "Take work plan 1 of ask-for-a-tool-1 (m4-otter)" -- .agent/plans/tiers/work-plans/ask-for-a-tool-1-01.md
   git push origin main
   ```
   If the push is refused, start no code. Fetch and read the plan on `origin/main`. If another agent has it, drop my commit and tell the Coordinator. If it is still free, rebase and push again.

5. **Message to the Coordinator**, once the push succeeds:
   > I have taken work plan 1, "Each tool has a line of members who asked for it" (`ccb7827b-f7e8-43bf-a421-ab8780caca22`), at 2026-11-19T14:05:00Z. The claim is on `main`. I will change only `src/loans/line.ts` and `src/loans/line.test.ts`, starting with the failing test. I read `next(tool)` as taking the member out of the line, so a second call gives the second asker. Work plan 2 must wait until this one is done.

6. **Command:** make a branch for pull request #A.
   ```sh
   git switch -c ask-for-a-tool-1-01
   ```

7. **File:** create `src/loans/line.test.ts` and do not create `line.ts` yet.
   ```ts
   import assert from 'node:assert/strict';
   import { test } from 'node:test';

   import { ask, next } from './line.ts';

   test('members who ask for one tool come back in the order in which they asked', () => {
     ask('drill', 'first member');
     ask('drill', 'second member');

     assert.equal(next('drill'), 'first member');
     assert.equal(next('drill'), 'second member');
   });
   ```
   I saw no `package.json` or test setup in this copy, so this uses Node's own test runner, which needs a Node version that runs TypeScript directly (22.18 or later).

8. **Command:** run the test and see it fail.
   ```sh
   node --test src/loans/line.test.ts
   ```
   **Expected:** it fails with `ERR_MODULE_NOT_FOUND` for `src/loans/line.ts`, because the module is not written yet. Any other failure is a setup problem, to be mended before going on.

I stop here, at the first failing test.
