I can't find the file you want split. No file came through with your message, the working directory (`<workspace>`) is empty, and the rest of the repo holds only git config and Claude lock files. Nothing has been changed.

Could you send me the file's full path, or copy it into the working directory? If it belongs to a larger project, the whole project is better, because I'll need to update whatever imports it.

Once I have it, I'll group the code by responsibility, move each group into its own module, and fix the imports. Behaviour will stay the same. Unless you'd rather I didn't, I'll keep the original file as a thin entry point that re-exports the public names, so existing callers don't break.
