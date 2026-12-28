Your message says "this file", but no file came through with it, and the working directory (`<workspace>`) is empty, so I haven't changed anything.

Which file do you want split? Send me its full path, or paste the contents here.

Once I have it, I'll group the code by responsibility and give each group its own module. Unless you say otherwise, I'll keep behaviour unchanged and leave the original file as a thin entry point that re-exports the public names, so existing imports keep working. If you'd rather update the callers and delete the original, tell me when you send the path.
