WHAT:
The printed recipe will give the amounts for the number of servings the cook chose, instead of always giving them for four. The change is for cooks who print a recipe.

WHY:
Today a cook can change the servings on the screen, but the paper still shows the amounts for four, so the two don't match whenever the cook picks another number. Any consequence beyond that mismatch is NOT SAID.

HOW:
`src/print/page.ts` will be changed to take the number of servings from the page's address, call the existing `scaleAmounts` in `src/recipe/scale.ts` (the one the screen uses) with it, and print the amounts that come back. The text cuts off while describing where the number of servings is found, so any further detail on that is NOT SAID.
