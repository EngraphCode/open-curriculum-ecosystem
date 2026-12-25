WHAT: When a cook prints a recipe, the paper will show the amounts for the number of servings they chose, instead of always the amounts for four. How the paper looks stays the same.

WHY: The text gives only the mismatch: a cook can change the servings on screen and the amounts follow, but the printed recipe still shows the amounts for four. What harm or cost that causes is NOT SAID.

HOW: The print page (`src/print/page.ts`), which now reads the stored amounts directly, will call `scaleAmounts`, the function the screen already uses, from where it is in `src/recipe/scale.ts`. It will pass the number of servings from the page's address and print the amounts that come back.
