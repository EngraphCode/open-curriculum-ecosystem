I don't have a file to split yet: none came through with your message, and the working directory (`<workspace>`) is empty. The repo has no commits either, so I can't recover it from history.

Could you send me the file's path, or put it in that directory? If other code imports it, include that too, or tell me where the project root is, so I can keep those imports working.

Once I have it, I'll group the code by responsibility and move each group into its own module without changing behaviour. Unless you'd rather update every caller, I'll keep the original file as a thin entry point that re-exports the public names, so existing imports don't break.
