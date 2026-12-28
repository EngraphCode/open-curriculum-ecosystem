I can't find the file: the working directory (`<workspace>`) is empty, and nothing was attached to your message. The repo also has no commits, and its only untracked entries are `.gitconfig` and `.local/`, one level up. I haven't changed anything.

Send me the file's path, or put it in this directory. If other code imports it, I'll need access to that too so I can check the imports still work.

Unless you'd rather something different, I'll split it like this:
- **Modules:** one for each responsibility, with shared types and helpers in their own module only where more than one of the others needs them.
- **Existing imports:** the original file stays as a thin entry point that re-exports its public names, so callers don't break.
- **Behaviour:** I'll only move code. If I spot bugs or possible cleanups, I'll list them separately.
