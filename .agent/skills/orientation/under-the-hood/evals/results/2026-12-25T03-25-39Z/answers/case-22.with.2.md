Most likely, `pnpm sdk-codegen` ran between yesterday and this morning and overwrote it. Each run rewrites the files under `src/types/generated/` from the OpenAPI schema, so hand edits there don't survive (`docs/architecture/openapi-pipeline.md:32`). I can't confirm that's what happened, or what triggered the run: this checkout contains only docs, with no generated files, generator code or commit history.

**To make the change stick**, put it in the generator's templates in `code-generation/`, run `pnpm sdk-codegen`, and commit the template and the regenerated output together. If the change is really about the API's shape (an endpoint, parameter or response), it belongs in the upstream OpenAPI schema instead, because the run fetches that too.

**To recover the edit or confirm the cause**, run these in your full checkout:

- `git log -p -- <path/to/file>` shows whether your edit was committed and which commit replaced it.
- `git reflog` and `git stash list` show whether a checkout, reset, rebase or stash removed it instead.

If you never committed it, Git probably won't have a copy, so try your editor's local history.

If you tell me which file it was and what you changed, I can help work out whether it belongs in a template or the schema. For the exact template, I'd need the checkout that contains `code-generation/`.
