I couldn't find a release skill, so I haven't moved anything. The working directory, `<workspace>`, came up empty, including `.agent`, `.claude`, `.agents` and `.cursor`. The plugin's skills folder has no release skill either. My searches elsewhere under `<scaffold>` were denied by the permission mode.

**What I need from you:** the path to the skill, or a session started in the repository that holds it. This session also has no file-editing tool loaded, so I'd need that as well, or I can give you the exact text to apply.

**How I'd make the move:**
- **Table:** it goes into `references/<what-it-holds>.md` inside the skill's own folder. The step that uses it gets a link saying when to open it.
- **What stays in the main file:** any row that is needed on every release, or that guards against harm. Examples are "never publish from a dirty tree", a required approval or an irreversible step. An agent may never open the reference, so a guard kept only there is weakened.
- **Copies:** if the repository uses the `SKILL-CANONICAL.md` layout, I'd edit that file. You'd then need to run `pnpm skills:generate`, because edits to the generated copies are lost at the next render.

**One thing to confirm:** why are you moving it? If the file is too long, I'd first cut anything the table repeats from elsewhere in the skill. If only some releases need the table, moving it whole is probably right, apart from any guard rows.
