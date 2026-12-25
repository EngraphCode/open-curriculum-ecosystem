Nothing has been deployed to staging. I couldn't find a deploy skill to follow, or anything to deploy:

- **No deploy skill:** none of the skills available in this session is a deploy skill. The closest ones cover commits, pull requests and quality gates.
- **Empty project:** a file search of `<workspace>` found no files, and the repo's recent commit list is empty.
- **No staging config:** a search for "staging" or "deploy" in the parent `home` directory found nothing. A wider filename search was blocked by permissions, so the skill could still be somewhere I can't see.

I may simply have been started in the wrong directory. To go ahead, I need one of these:

1. **The right repo:** restart me from the project you want to deploy. If its deploy skill is in `.claude/skills/`, it should load automatically.
2. **The skill's location:** send me the path to its `SKILL.md`, or the name of the plugin it comes from if that needs installing.
3. **The deploy steps:** paste the staging procedure, along with where the code lives.

I also don't have a shell tool in this session, so I can't run deploy commands even with the steps. You'd need to enable Bash as well, and allow the deploy commands, because this session automatically denies anything that isn't pre-approved.
