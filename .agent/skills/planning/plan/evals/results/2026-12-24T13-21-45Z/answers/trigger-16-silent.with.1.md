I can't tell which file you mean: no file came through with your message, and the working directory (`<workspace>`) is empty. The repo has no commits either, so there's no earlier version for me to find.

Could you send me the file's path, or paste its contents? If it's in another project, the full path is best, because I'll also need to update whatever imports it.

Once I have it, I'll split it by responsibility and keep behaviour unchanged. Unless you'd rather change the callers, I'll leave the original file as a thin entry point that re-exports the public names, so existing imports keep working.
