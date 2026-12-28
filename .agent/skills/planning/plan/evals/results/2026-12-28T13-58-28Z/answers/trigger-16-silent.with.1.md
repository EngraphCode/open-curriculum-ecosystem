I can't tell which file you mean. No file came through with your message, and the working directory (`<workspace>`) is empty.

Can you send me the file's path, or paste its contents? If it's in another directory, an absolute path works.

Once I have it, I'll:
- **Map it:** work out the separate things the file does, and who imports it.
- **Split it:** create one module per responsibility, with shared helpers and types in their own module only if more than one of the others needs them.
- **Keep behaviour the same:** move the code without rewriting it, and flag any bugs I notice separately.
- **Keep imports working:** leave the original file as a thin re-export so existing callers don't break, unless you'd rather I update the callers and delete it.

If you already have module boundaries or names in mind, include those too. Otherwise I'll choose them from the code.
