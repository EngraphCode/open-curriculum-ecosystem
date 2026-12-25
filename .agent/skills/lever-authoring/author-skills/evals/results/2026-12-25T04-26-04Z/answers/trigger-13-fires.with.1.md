I couldn't find a backup skill, so I haven't changed anything. This repo has no files apart from git and local state, and none of the skills loaded in this session is about backups. My search of the folder above the repo was denied.

**What I need from you:** the path to the skill's file, or its frontmatter and body pasted here. One or two real requests where an agent should have opened it and didn't would also help, because the new wording should match those.

An agent decides whether to open a skill mostly from its name and description. These are the usual faults I'll check for:

- **It says what the skill is, not when to use it.** "Backup utilities and procedures" gives an agent no moment to act on.
- **It only matches the word "backup".** The right moment is often a request that never says it, such as "drop this table", "run the migration" or "wipe the old bucket".
- **The trigger is in the body.** An agent only sees the body after it has opened the skill.
- **It doesn't say what it's not for**, so it blurs into neighbouring skills.

The new description would probably look something like this, with the details corrected to match what the skill really does:

```yaml
description: Take and verify a backup of <what it covers>. Use before a migration, bulk delete, overwrite or other change that is hard to undo, or when asked to back up, snapshot or export data. Not for <nearest neighbour, e.g. restoring>.
```

**A description may not be enough.** If a missed backup could lose data, also add a hook that blocks the risky command until a backup exists, or a line in `CLAUDE.md`, which every session loads. It's also worth checking that the skill is installed where those agents run and isn't set to `disable-model-invocation: true`. In either case, no rewording would help.
