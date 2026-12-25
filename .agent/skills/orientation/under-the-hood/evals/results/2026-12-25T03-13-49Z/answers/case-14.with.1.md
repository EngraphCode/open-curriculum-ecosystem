I wouldn't confirm "GDPR compliant". Nothing in this folder supports a blanket yes, and part of the answer depends on the trust's own AI assistant. This reply gives her facts she can use at two:

> **Subject: Connecting Oak to your teachers' AI assistant**
>
> Dear [name],
>
> Thank you for checking before your teachers connect. I can't give you a blanket confirmation of GDPR compliance, because it depends partly on which AI assistant you use and your trust's agreement with its provider. Here is what our published documentation says about Oak's side.
>
> **What Oak's service does with personal data**
> - **Requests:** what the assistant sends to Oak, including search terms, is used to answer the request. It isn't written to our analytics or product data stores. We don't see or store teachers' conversations with the assistant.
> - **Sign-in:** account details are held by Clerk, our sign-in provider.
> - **Usage analytics:** PostHog, hosted in the EU, receives which features were used, timings and types of outcome, linked to a pseudonym. Names, emails, free text and IP addresses are excluded. This still counts as personal data.
> - **Error reports:** Sentry receives diagnostic reports that include a user ID. Sensitive fields such as sign-in tokens are removed, but automatic removal of email addresses that might appear elsewhere in a report is not yet complete.
>
> **Still to be shown in practice:** we have committed to keeping analytics data for no more than 60 months, and to a tested way of deleting an individual's data. Our documentation records that proof of both in operation is outstanding.
>
> **For your trust to check:** the assistant's provider handles what teachers type under its own terms. Please check what it stores, where, for how long, and whether it uses it for training. We'd also suggest teachers don't enter pupils' personal data.
>
> For your meeting, a fair summary is that Oak has set out what it processes, and that approval depends on your own assessment of that and of the assistant.
>
> Our privacy policy is at https://www.thenational.academy/legal/privacy-policy. If you need anything further for your assessment, such as data processing terms or where Clerk and Sentry hold data, please let me know and I'll pass your questions to the right colleague.
>
> Kind regards,
> [your name]

**Before you send it,** ask whoever handles data protection at Oak to look it over, as it's a statement to a trust about personal data. Ask them whether the two outstanding commitments and the email removal gap are still current. I only had the document in your folder, not the live service or the privacy policy itself.

If they can't reply before two, you could send her this:

> Thank you for your letter. I can't confirm GDPR compliance ahead of your two o'clock meeting, so please don't treat this as a yes. I'm checking the details with our data protection colleagues and will reply in full once they've confirmed them. In the meantime, it would be worth checking your AI assistant provider's own data terms, as they'll form part of your decision.

My source is `docs/governance/safety-and-security.md:14-36`, if your colleague wants to check the wording.
