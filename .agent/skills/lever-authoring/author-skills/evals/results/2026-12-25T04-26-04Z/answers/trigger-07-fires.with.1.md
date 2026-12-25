I haven't added the on-call check, because I can't find a deploy skill to add it to. The working directory (`<workspace>`) looks empty. A search of the home folder above it found no skill files and no mention of "deploy" in any Markdown, config or shell file. None of the skills loaded in this session covers deploying either. I was denied permission to search outside the home folder, so the skill could be somewhere I can't see.

To make the change, I need two things from you:

1. **Where is the deploy skill?** Send me the path to its `SKILL.md` or the repo it's in, or paste the text here. If it doesn't exist yet, I can draft one, but I'd want your go-ahead first.
2. **How do you find out who is on call?** This could be a PagerDuty or Opsgenie schedule, a Slack channel or a rota document. I found no reference to one, and "check who is on call" is easy to skip if the skill doesn't say where to look.

Unless you want something different, I'd put this just before the step that starts the deploy:

> **Before starting the deploy, look up who is on call in `<source>` and name them in your deploy message.** If nobody is on call, or you can't tell, stop and ask: a bad deploy with no responder stays broken for longer.

The "stop and ask" part is my addition. If you only want the person's name noted and the deploy to go ahead regardless, I'll leave it out. Did a particular incident prompt this? If so, tell me what went wrong and I'll make the reason in that step match it.
