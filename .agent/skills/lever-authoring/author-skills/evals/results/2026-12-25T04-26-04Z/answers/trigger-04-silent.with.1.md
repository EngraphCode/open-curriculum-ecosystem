I can't tell you which skills were used or unused last month (November 2026), because I couldn't get to any usage records. I don't want to guess, since missing data isn't evidence that nobody used a skill.

- **Project folder:** it has no usage logs. The home directory I could list contains only Git config and Claude lock files.
- **Claude session history:** this is where skill calls would normally be recorded. My searches covering it were denied by this session's permission mode, so I don't know what's there.

**What I need from you:** one of these would let me continue:
1. **A team-wide source (best):** an analytics or telemetry export with skill name, date and, ideally, user. If you have one, put it in this project folder.
2. **Local history:** allow `Glob`, `Grep` and `Read` on `<scaffold>/config`, and I'll count the skill calls in the session transcripts.

Local history has two limits:
- It only covers sessions stored on this machine, so it can't show that *nobody* on the team used a skill.
- Claude Code deletes transcripts after about 30 days by default. As it's now 25 December, most of November may already be gone unless you've extended that setting.

With either source, I'd compare the usage against the 33 `oak-*` skills installed here and list the used ones with counts, then the ones with no recorded use. I'd leave out Claude Code's built-in skills unless you want them included.

Do you have a team-wide export, or should I use local history?
