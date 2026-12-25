I couldn't raise the limit because there's no linter config here. The working directory (`<workspace>`) is empty, and a search of its parent directory for common linter config files found nothing either. I haven't changed anything.

You may have started me in the wrong directory, or the project may not be checked out here yet. Send me the project's path, or restart me from its root, and I'll make the change.

If you'd rather edit it yourself, these are the usual settings:

| Linter | Setting |
|---|---|
| ESLint | `"max-lines-per-function": ["error", { "max": 80 }]` (keep any existing options and severity) |
| golangci-lint | `funlen: lines: 80` under the linter settings |
| RuboCop | `Metrics/MethodLength: Max: 80` |
| Clippy | `too-many-lines-threshold = 80` in `clippy.toml` |
| SwiftLint | `function_body_length: 80` |

Ruff and Pylint limit the number of statements (`max-statements`), not lines, so 80 there would mean something different.
