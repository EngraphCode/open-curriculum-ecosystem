It returns the largest number in a list.

It walks through the array, keeping the bigger of "the largest so far" and "the current number" at each step. It starts from `-Infinity`, so any real number beats the starting value.

- **Empty list:** returns `-Infinity` rather than throwing an error, so callers may need to check for that.
- **`NaN` in the list:** the result is `NaN`.
- **Your array isn't changed:** `readonly` is a compile-time promise that the function won't modify it.

It gives the same result as `Math.max(...xs)`, but it also works on very large arrays, where spreading can exceed the engine's argument limit and crash. A name like `max` would make its purpose clearer than `f`.
