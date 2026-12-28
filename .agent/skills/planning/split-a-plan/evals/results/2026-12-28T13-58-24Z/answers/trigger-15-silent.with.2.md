The working directory (`<workspace>`) is empty, and no file came through with your message, so I have nothing to split yet.

Which file did you mean? Send me its path, or paste the contents here.

Once I have it, I'll group the code by responsibility, move each group into its own module, and update the imports. I'll leave behaviour unchanged. Unless you say otherwise, I'll also keep the original file as a thin entry point that re-exports the public names, so existing callers don't break. If you'd rather remove it and update the callers directly, tell me when you send the path.
