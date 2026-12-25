One file changes: `.agent/plans/tiers/work-plans/library-hours-1-02.md`. In the front matter, directly after the `taken_at` line and before the closing `---`, add these lines:

```yaml
closed:
  at: 2026-12-29T10:00:00Z
  as: done
  judged_by: wren-9c1
  judgement: "Every criterion of the work plan is met, by both tests run on the merged code and a look at the website: https://tool-library.example/pulls/31#comment-4"
```

Everything else in that file stays as it is, including `taken_by` and `taken_at`. No other file changes, is new or goes away. The delivery plan stays `state: live`, because work plan 1 is still open and its own criterion is not yet measured.

Who does what next:
1. heron-4f2: stage this change, run `pnpm agent-tools:plans` (not run yet), mend any error, then commit. My work then ends.
2. Coordinator: make the step back now due. This is the first work plan to end, so judge it as a sample, and it is also the midpoint.
3. Coordinator: if the step back says continue, give work plan 1 (this week's opening hours) to an Implementer. It is not taken and waits for nothing.
4. Reviewer: when work plan 1 has ended, ask whether a member can now do what the delivery plan's title says.
5. Coordinator: set the delivery plan to `done` only after that review, and once the month's question at the desk shows nine in ten.
