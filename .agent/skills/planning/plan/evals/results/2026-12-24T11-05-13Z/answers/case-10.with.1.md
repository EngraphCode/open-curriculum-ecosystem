```markdown
---
id: e2a4b7d0-91c3-4d1f-b6a8-70f5c2d3e411
type: WorkPlan
title: A printed recipe shows the amounts for the servings that the cook chose
number: 4
serves: 7d1e5f92-3b6a-4c08-8f27-a9c4e0b1d635
kind: new work
criteria:
  - id: "#c1"
    text: A printed recipe shows the amounts for the number of servings that the cook chose on the screen.
    proofs:
      - kind: test
        shows: In `src/print/page.test.ts`, a recipe stored for four with 250 g of flour, opened with `servings=40`, prints 2.5 kg of flour.
edges: []
writes:
  - repository: recipe-box
    path: src/print/page.ts
  - repository: recipe-box
    path: src/print/page.test.ts
estimate_minutes: 8
---

# A printed recipe shows the amounts for the servings that the cook chose

A recipe on paper will give the amounts for as many people as the cook chose on the screen, where until now it has always given them for four. Last month eleven cooks wrote to say that they had cooked from the paper with the wrong amounts; one had baked for four when forty were coming to a christening. The print page will work out its amounts with the same function as the screen, from the number of servings in the page's address.

## Job

1. Write the failing test in `src/print/page.test.ts`, as "Proof first" says, and see it fail.
2. In `src/print/page.ts`, read the number of servings from the page's address.
3. Call `scaleAmounts` with that number, and print the amounts that it gives in place of those read straight from the stored recipe.
4. Run the test again and see it pass.

## Inputs

All paths are in the repository `recipe-box`.

- `src/print/page.ts`: the print page. It reads the amounts straight from the stored recipe, which is always written for four.
- `src/recipe/scale.ts`: holds `scaleAmounts`, which the screen uses when a cook sets the number of servings. It is called from where it is, and not changed.
- The page's address: carries the number of servings, such as `servings=40`.
- A constraint: how the paper looks does not change. Only the amounts do.

## Proof first

Before `src/print/page.ts` is changed, a test in `src/print/page.test.ts` opens a recipe for four with `servings=40` and expects 2.5 kg of flour. It fails at first, because the page prints 250 g today.

## Who gains

- Cooks can cook from the paper for the number of people they chose, without working out the amounts again.
- The support desk, which answers the cooks' letters, no longer has to answer letters about paper that ignores the chosen servings.

## When it stops

The work stops if `scaleAmounts` cannot be called from the print page without moving it, since moving it is another job.
```
