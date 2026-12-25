Most likely `pnpm sdk-codegen` ran after your edit and overwrote it. It regenerates everything under `src/types/generated/`, and `docs/architecture/openapi-pipeline.md:32` says that any edit to a generated file is lost on the next run.

I can't confirm that run happened. This checkout only has the docs and README, with no generator, generated files or commit history. A branch switch, pull or discarded change could also have removed your edit.

**To make the change stick**, put it in the right source and then run `pnpm sdk-codegen`:
- **Output or behaviour:** change the generator's templates in `code-generation/`.
- **An endpoint, parameter or response:** change the OpenAPI schema. It's hosted by the Oak Curriculum API and fetched on each run, so the fix has to be made there.

Commit the source change and the regenerated files together.

**To recover yesterday's edit or see what removed it**, run these in your full checkout:
- `git log -p -- <path to the file>` shows whether your edit was ever committed, and which commit replaced it.
- If it was never committed, try your editor's local history (Timeline in VS Code, Local History in JetBrains). Git won't have a copy unless you staged or stashed it.

If you tell me what you changed, or point me to the full checkout, I can help find which template it belongs in.
