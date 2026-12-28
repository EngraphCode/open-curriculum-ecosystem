I don't have a file to split yet: your message didn't name one or include its contents, and the working directory (`<workspace>`) is empty.

Can you send me the file's path, or paste its contents? If it belongs to a larger project, the project's path is better, because I'll also need to update whatever imports it.

Unless you'd rather do it differently, I'll:

- **Split by responsibility:** each module gets one job, with shared types and helpers in their own module only if several others need them.
- **Keep behaviour the same:** I'll move code without rewriting it, and tell you about any bugs I notice instead of fixing them along the way.
- **Keep existing imports working:** the original file stays as a thin entry point that re-exports the public names. If you'd prefer to remove it and update every caller, tell me.
