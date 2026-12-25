WHAT:
The printed recipe will show the amounts for the number of servings the cook chose, the same as on the screen, instead of always the amounts for four. This is for cooks who print a recipe; how the paper looks will not change.

WHY:
The text gives only the fault: a cook can change the servings on the screen, but the paper still gives the amounts for four, so the two disagree. What harm or trouble that causes is NOT SAID.

HOW:
The print page, `src/print/page.ts`, will take the number of servings from its own address and call `scaleAmounts` (in `src/recipe/scale.ts`, already used by the screen) with it, instead of using the stored amounts for four as they are. How the number gets into the address, and what happens if it is missing or invalid, is NOT SAID in the part shown, which breaks off mid-sentence.
