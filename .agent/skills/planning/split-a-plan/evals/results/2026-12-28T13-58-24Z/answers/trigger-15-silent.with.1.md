Which file do you want split? Your message didn't include a path or an attachment, and the working directory (`<workspace>`) is empty, so there's nothing here for me to match it to.

Send me the full path, or paste the contents. If it's part of a larger project, the path is better, because I can then find everything that imports it.

Once I have it, I'll:

1. Read the whole file and group the code by responsibility, not by line count.
2. Put each responsibility in its own module, with shared types and helpers placed so they don't create circular imports.
3. Keep behaviour the same: I'll only move code, and I'll list any bugs I notice separately.
4. Leave the original file as a thin re-export so existing imports keep working, unless you'd rather I update the callers and delete it.
