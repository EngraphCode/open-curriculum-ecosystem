I can't tell which file you mean: no file came through with your message, and the working directory (`<workspace>`) is empty. Git status shows nothing likely either, only `.gitconfig` and `.local/` in the parent directory.

**What's the path to the file?** You can also paste its contents here. If it's part of a larger project, the project's path is better, so I can update everything that imports it.

Unless you'd prefer otherwise, I'll split it like this:
- **Modules:** one per responsibility, based on what the code does rather than on equal file sizes.
- **Existing imports:** the original file stays as a thin entry point that re-exports the public names, so current callers keep working.
- **Behaviour:** code is only moved, with no logic changes or renames. I'll list any bugs I notice separately.
