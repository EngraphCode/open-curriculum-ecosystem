I can't tell which file you mean: no file came through with your message, and the working directory (`<workspace>`) is empty.

Send me the file's path, or paste its contents here. If it's part of a larger project, the project's path is better, because I'll also need to update whatever imports the file.

Once I have it, I'll group the code by responsibility, move each group into its own module, and leave behavior unchanged. Unless you'd rather I didn't, I'll keep the original file as a thin entry point that re-exports the public names, so existing imports keep working.
