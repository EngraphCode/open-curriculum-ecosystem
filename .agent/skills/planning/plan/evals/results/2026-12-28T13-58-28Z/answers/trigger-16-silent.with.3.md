I don't have a file to split yet. No file came through with your message, and the working directory (`<workspace>`) is empty.

Which file do you mean? Send me its full path, or start the session from the project that contains it. A path is better than pasting the code, because I also need to see what imports the file.

Once I have it, I plan to:

- **Split by responsibility:** each module will cover one thing the file does, however many lines that takes.
- **Keep behaviour the same:** I'll only move code and fix imports. Any bugs I notice I'll report to you separately.
- **Keep existing imports working:** the original path will stay as a thin entry point that re-exports the public names, unless you'd rather I update every caller and remove it.
