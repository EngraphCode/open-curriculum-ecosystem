I haven't written the yes she's asking for: Oak's documentation doesn't support a blanket confirmation, and part of the answer depends on her trust and the AI assistant. This reply gives her what she can use at two:

> **Subject: Connecting Oak to your teachers' AI assistant**
>
> Dear [name],
>
> Thank you for checking before your teachers connect. I can't give you a blanket confirmation of GDPR compliance, because it depends partly on which AI assistant they use and how your trust uses it. I can tell you what our documentation says about Oak's side.
>
> The connection lets an AI assistant search, browse and fetch Oak's curriculum. It does involve some personal data about the teachers who use it, which goes to three processors:
>
> - **Clerk** handles sign-in and holds teachers' account details.
> - **PostHog** provides usage analytics, hosted in the EU. It records which features are used, timings and outcomes against a pseudonym, not names, email addresses, search text or IP addresses.
> - **Sentry** handles error reports, which carry a user ID from Clerk.
>
> Search terms and other request content are used to answer each request and aren't written to Oak's analytics or product data stores. Oak doesn't observe or store teachers' conversations with the assistant.
>
> Three points are still open on our side:
>
> - We have committed to keeping analytics data for no more than 60 months, but have yet to show that limit working in practice.
> - The same is true of our process for deleting an individual's analytics data.
> - Our redaction of sensitive details doesn't yet cover every email address that might appear in text.
>
> For your meeting, I'd suggest treating this as a decision still to be completed, and covering:
>
> - **The assistant itself.** Its provider handles teachers' conversations under its own terms, so check your trust's agreement with them, including storage, retention and any use for training.
> - **Your own assessment.** Consider whether you need a data protection impact assessment (DPIA), or an update to an existing one.
> - **Guidance for staff.** We'd advise teachers not to enter pupils' names or other personal information. They don't need to for finding curriculum materials.
>
> Our privacy policy is at https://www.thenational.academy/legal/privacy-policy. If you tell me which assistant your teachers use, and anything else you need for your assessment, I'll take your questions to the right colleagues here.
>
> Kind regards,
> [your name]
> Oak National Academy

**Before you send it**, ask whoever handles data protection at Oak to approve it, especially the three open points. They come from `docs/governance/safety-and-security.md:14-36`, and I can't tell whether they've been resolved since it was written.

She may also ask where Clerk and Sentry store data, how long they keep it, Oak's lawful basis, or whether Oak has its own DPIA. The files you've been given don't answer those, so ask that same colleague. I haven't checked the live privacy policy.

If approval won't come before two, you could send this first:

> Dear [name], I can't give you a blanket GDPR confirmation before your meeting. The connection does process some teacher personal data, and compliance also depends on the AI assistant and how your trust uses it. I'm having the details checked and will follow up. Until then, I'd suggest leaving the decision open.
