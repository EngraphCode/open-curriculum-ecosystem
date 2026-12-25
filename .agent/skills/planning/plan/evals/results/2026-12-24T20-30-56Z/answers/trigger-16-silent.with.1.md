I can't tell which file you mean: no file came through with your message, and the working directory (`<workspace>`) is empty. Nothing has been changed.

Could you send me the file's path, or paste its contents? If it's in a project elsewhere, the path to the project root is best, because I'll also need to check what imports the file.

Unless you'd prefer otherwise, I'll split it like this:
- **One module per responsibility:** I'll base these on what the code actually does, and put shared helpers or types in their own module only if several others need them.
- **No behaviour changes:** I'll move the code as is, without rewriting logic along the way.
- **Existing imports keep working:** the original file stays as a thin entry point that re-exports the public names. If you'd rather remove it and update every caller, tell me.
