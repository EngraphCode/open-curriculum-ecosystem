I can't tell which file you mean. Your message doesn't include a path or an attachment, and the working directory (`<workspace>`) is empty, so nothing has been changed.

Could you send me the file's path, or paste its contents here? If it's in another project, the full path is enough.

Once I have it, I'll:
- Group the code by what it does, with one module for each responsibility.
- Keep behaviour the same, moving code rather than rewriting it.
- Update imports in any files that use it. If other code depends on the original path, I'll leave a thin re-export there so nothing breaks.

If you already have module names or boundaries in mind, include those too. Otherwise I'll choose them based on the code.
