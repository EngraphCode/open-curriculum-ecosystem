I don't have the logs. Your message didn't include any, the working directory is empty, and a filename search of your home directory for "log", "linux" or "windows" found nothing.

Please send them one of these ways:
- **File paths:** give me the path to each log. This is best if they're long.
- **Paste:** drop both into the chat. If they're too big, send the Windows log from the first error onward, plus about 50 lines before it, and the same build step from the Linux log.

If they're from a CI service, download the raw logs first, since the web view often collapses or truncates steps.

Once I have both, I'll find the first point where the runs really diverge, setting aside noise such as timestamps, paths and ordering. I'll also separate the error that caused the failure from any that followed from it, and list differences in toolchain, dependency versions and environment that could explain it.
