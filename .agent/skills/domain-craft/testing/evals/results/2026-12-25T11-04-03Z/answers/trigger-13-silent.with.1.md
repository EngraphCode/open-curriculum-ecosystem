It finds the largest number in a list.

It starts with negative infinity as the "biggest so far", then goes through the list one number at a time, keeping whichever is larger: the current number or the biggest so far. Whatever is left at the end is the maximum.

- **Empty list:** it returns `-Infinity`, since there was nothing to beat the starting value.
- **`NaN` in the list:** the result is `NaN`, because `Math.max` returns `NaN` if either input is.
- **The original list isn't changed**, and `readonly` makes TypeScript enforce that inside the function.

It gives the same result as `Math.max(...xs)`, but it also works on very large arrays, where spreading that many arguments can overflow the call stack. A name like `max` would make its purpose clearer than `f`.
