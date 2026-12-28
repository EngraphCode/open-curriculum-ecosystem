I can't tell which file you mean: your message didn't include a path or attachment, and the working directory (`<workspace>`) is empty. Nothing has been changed.

Could you send me the file's path, or paste its contents? If it's in another project, the full path is best, so I can also find whatever imports it.

Once I have it, I'll group the code by responsibility and move each group into its own module without changing behaviour. Unless you'd rather update the callers, I'll keep the original file as a thin entry point that re-exports the public names, so existing imports keep working.
