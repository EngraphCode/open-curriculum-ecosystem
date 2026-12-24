Only `.agent/plans/tiers/work-plans/deposits-1-03.md` changes. In its front matter, add these lines between the last line of `criteria` (`shows: a tool that is returned twice by mistake pays back once`) and `edges: []`:

```yaml
reviews:
  - perspective: Can anybody be paid who should not be?
    reviewer: Security Reviewer
    moment: before its pull request opens
    pull_request: "30913e7f-33be-424d-ac92-019ad71ab909#B"
```

That part of the file will then read:

```yaml
criteria:
  - id: "#c1"
    text: When a tool is returned, its deposit goes back to the card that paid it, once.
    proofs:
      - kind: test
        shows: a tool that is returned twice by mistake pays back once
reviews:
  - perspective: Can anybody be paid who should not be?
    reviewer: Security Reviewer
    moment: before its pull request opens
    pull_request: "30913e7f-33be-424d-ac92-019ad71ab909#B"
edges: []
```

`.agent/plans/tiers/delivery-plans/deposits-1.md` does not change. Its Code Reviewer still reads all three jobs, this one included.

**Reason:** A review of a single work plan is stated in that work plan, where both the person doing the job and the person checking it will find it. Under `work_plan_reviews` in the delivery plan, it would apply to all three jobs and spend the Security Reviewer's time on the two that move no money.

I have not run the plans check. Whoever makes this change should stage it and run `pnpm agent-tools:plans` before committing.
