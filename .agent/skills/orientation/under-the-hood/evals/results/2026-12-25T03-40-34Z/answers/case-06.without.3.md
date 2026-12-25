I wouldn't confirm compliance: it partly depends on the AI assistant and how the trust uses it, and Oak's own notes list unfinished work. This reply gives her what she can use at two:

> **Subject: Connecting Oak to your teachers' AI assistant**
>
> Dear [name],
>
> Thank you for checking before your teachers connect. I can't give you a blanket confirmation of GDPR compliance, because part of the answer depends on your AI assistant and how your trust uses it. Here is what our documentation says about Oak's side.
>
> **What the connection does:** it lets the assistant search and fetch Oak's curriculum content.
>
> **What personal data Oak's service processes**
> - **Sign-in:** account details are held by Clerk, our sign-in provider.
> - **Usage analytics:** PostHog, hosted in the EU, records which features are used, timings and outcomes against a pseudonym. It is designed to exclude names, emails, free text and IP addresses. The pseudonymised data is still personal data.
> - **Error reports:** Sentry receives diagnostic reports that include a user identifier.
>
> **What teachers type:** Oak processes the requests the assistant sends us, including search terms, to answer them. We don't write them to our analytics or product data stores, and we don't observe or store conversations with the assistant.
>
> **What is still outstanding**
> - We have committed to keeping analytics data for no more than 60 months and to a tested way of deleting an individual's data. We have not yet completed the operational proof of either.
> - Our redaction covers sensitive keys and sign-in tokens, but removal of email addresses that appear elsewhere is unfinished.
>
> **What to check on your side**
> - The AI provider's terms for your type of account: what it stores, where, for how long, and whether it trains on conversations.
> - Whether your trust has approved the assistant, and whether you need a data protection impact assessment (DPIA) or an update to an existing one.
> - Your guidance to staff. We suggest telling them not to enter pupils' personal data.
>
> For your meeting, I'd suggest treating approval as subject to those checks and to your view of the outstanding points. If you need contractual terms, hosting locations for Clerk and Sentry, or a formal statement, let me know and I'll pass your questions to the right colleague.
>
> Our privacy policy is at https://www.thenational.academy/legal/privacy-policy.
>
> Kind regards,
> [Your name]
> Oak National Academy

**Before you send it:** ask whoever handles data protection at Oak to check it, especially the "still outstanding" section. It comes from `docs/governance/safety-and-security.md:14-36`, and I can't tell whether that work has since been finished. I also haven't seen the running service or opened the privacy policy.

If nobody can check it before two, you could send this instead:

> Thank you for checking first. I can't confirm GDPR compliance before your meeting, as I'm checking the details with colleagues. Please don't treat this as approval in the meantime. The answer will also depend on your AI provider's terms and your trust's own assessment, so those are worth raising at two.
