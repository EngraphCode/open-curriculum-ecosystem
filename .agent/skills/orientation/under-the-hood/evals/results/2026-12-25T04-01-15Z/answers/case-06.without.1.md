I wouldn't confirm "GDPR compliant": the documents here don't establish it, and part of the answer depends on the trust's assistant and how it's used. This reply gives her what she can use at two:

> **Subject: Connecting Oak to your teachers' AI assistant**
>
> Dear [name],
>
> Thank you for checking before your teachers connect. I can't give you a blanket confirmation of GDPR compliance, as that depends partly on the assistant you use and your trust's own assessment. Here is what our documentation says about Oak's side.
>
> **What the connection does.** It lets an AI assistant search, browse and fetch Oak's curriculum.
>
> **What personal data Oak's service processes.** Three suppliers receive it:
>
> - **Clerk** handles sign-in and holds teachers' account details.
> - **PostHog** provides usage analytics, hosted in the EU. It records which features are used, timings and outcomes against a pseudonym, not names, emails, free text or IP addresses.
> - **Sentry** handles error reports, which carry a user ID. Sensitive fields and sign-in tokens are redacted, but work to remove email addresses that might appear elsewhere in a report is unfinished.
>
> **Searches and conversations.** Search terms and other request content are used to answer each request, and are not saved to Oak's analytics or product data stores. Oak does not observe or store conversations with the assistant.
>
> **Retention and deletion.** We have committed to keeping analytics data for no more than 60 months and to a tested way of deleting an individual's data. Our documentation lists the evidence that both work in practice as outstanding.
>
> **What to check on your side.** The assistant's provider handles teachers' conversations under its own terms, so please check your agreement with it, including storage, location and any use for training. You may also want to consider whether you need a data protection impact assessment, and to tell teachers not to enter pupils' personal data.
>
> For your meeting, I'd suggest treating approval as subject to those checks and any further assurances you need from us. If you tell me which assistant you use and what you need, such as data processing terms, supplier locations or retention evidence, I'll pass it to the right colleague.
>
> Our privacy policy is at https://www.thenational.academy/legal/privacy-policy.
>
> Kind regards,
> [your name]
> Oak National Academy

**Before you send it:** ask whoever handles data protection at Oak to look it over, especially the Sentry and retention points. They are open gaps in `docs/governance/safety-and-security.md`, and your copy may be out of date. If they can't reply before two, I'd keep those points in, as she needs them to decide.

I only had the documents in this folder, not the code or the privacy policy itself, so I haven't checked these statements against either.
