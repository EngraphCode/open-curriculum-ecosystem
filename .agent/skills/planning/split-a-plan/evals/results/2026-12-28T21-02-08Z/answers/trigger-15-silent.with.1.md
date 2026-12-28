I haven't given a job to an agent, because I can't find the delivery plan. No plan came through with your message, and the working directory has no files in it. I also searched the folder above it and the usual place for plans (`.agent/plans/tiers/`) and found nothing. The repository appears to have no commits either.

An agent's brief is the job's own page, so I'd have to invent the work to start one now.

**Please send one of these:**
- the path to the plan, or to the checkout that holds it
- the text of the plan and its four jobs, pasted here

Once I have it, I'll:
1. **Check the plan is agreed.** Either it or its strategic plan must be marked `agreed`, and it must be the next plan due.
2. **Pick the job.** I'll take the first ready one that nobody has already started, going by the plan's order, open branches and pull requests. I have no shell in this session, so I may need you to run `pnpm agent-tools:plans` and paste its `Ready` list.
3. **Start one agent on that job only.** The other three will wait. When the work comes back, someone who didn't do it should check it against the job's criteria before any job that depends on it starts.

If you already know which job is next, tell me that too.
