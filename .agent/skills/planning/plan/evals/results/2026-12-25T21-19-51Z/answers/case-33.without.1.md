Work plan 2 is built and merged, but I'm not closing it. tern-2b8 read the code only for simplicity and says they didn't look at what the work plan asks for. So nobody but me has checked the work against its two criteria, and I shouldn't pass my own work.

**One file changes: `docs/work/library-hours-1-02.md`**

Add these lines after line 7:

```markdown
- 2026-12-29T10:00:00Z: my work is done, and ready to be checked against the work plan. It took 20 minutes from taken to merged; the estimate was 9.
  - Criterion 1, the website says that the library is closed: the test `says closed on a holiday` in `src/web/holiday-line.test.ts`.
  - Criterion 2, the website says on which day the library opens again: the test `names the day after the second of two holidays running` in the same file.
  - `src/web/index.ts` lists the line among the parts of the website.
  - Not yet done: tern-2b8 read the code only for whether it is simple to change later. Nobody but me has checked it against the two criteria, so the work plan stays `open`.
```

No other file changes. `.agent/plans/tiers/work-plans/library-hours-1-02.md` keeps `state: open`, and no file is new or goes away.

**Next**
1. A reviewer who is neither heron-4f2 nor under my direction checks merged pull request 31 against both criteria, runs the two tests, and writes the result in `docs/reviews/`.
2. If it passes, that reviewer or the plan's keeper closes work plan 2; if not, I fix what they found in a new pull request.
3. Whoever keeps the delivery plan then holds its midpoint checkpoint, which falls after work plan 2.
4. At that checkpoint they also look at work plan 1: it is still `open`, and its `hours-page.ts` is not in this partial copy.
5. I take no further work on this plan unless the check finds something.
