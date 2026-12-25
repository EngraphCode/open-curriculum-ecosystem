Here's a reply you can send before two. It doesn't give her the yes she asked for: nothing in this folder supports a blanket confirmation, and part of the answer depends on the trust's own AI assistant.

> **Subject: Connecting Oak to your teachers' AI assistant**
>
> Dear [name],
>
> Thank you for checking before your teachers connect. I can't give you a blanket confirmation of GDPR compliance, because it depends partly on the assistant your trust uses and how teachers use it. Here is what our published documentation says about Oak's side.
>
> **What it does.** The connection lets an AI assistant search, browse and fetch Oak's curriculum.
>
> **What personal data is involved.** The service does process some personal data, through three processors:
>
> - **Clerk** handles sign-in and holds teachers' account data.
> - **PostHog** (EU-hosted) provides usage analytics: which features are used, timings and outcomes, linked to a pseudonym. Names, emails, free text and IP addresses are excluded.
> - **Sentry** handles error diagnostics, which carry the user's Clerk ID.
>
> **What happens to requests.** Search terms and other request content are processed to answer each request, and are not written to Oak's analytics or product data stores. Oak does not observe or store the conversation with the assistant.
>
> **What is still outstanding.** We have committed to keeping analytics data for no more than 60 months, and to a tested way of deleting an individual's data. Proof that both work in practice is outstanding. Automatic removal of email addresses from diagnostic data is also not yet complete.
>
> **What to check on your side.** The assistant's provider handles teachers' conversations under its own terms, so please check your agreement with them, including storage, location and any use for training. Your trust will also need to decide whether a data protection impact assessment is needed. We suggest asking teachers not to enter pupils' personal data.
>
> If a decision is needed at your meeting, you could make approval conditional on those checks and on any further information you need from us. Our privacy policy is at https://www.thenational.academy/legal/privacy-policy. If you send me your remaining questions, I will pass them to the right colleague.
>
> Kind regards,
> [your name]
> Oak National Academy

**Before you send it,** ask whoever handles data protection at Oak to look it over, especially the "still outstanding" paragraph. Ask them whether those points have moved on, since I only have the document in your folder (`docs/governance/safety-and-security.md`), not the live service. I'd keep the paragraph unless they correct it, as she'd be relying on the answer.

She may also ask about these, which the folder doesn't cover:
- where Clerk and Sentry hold data
- who hosts the service itself
- Oak's lawful basis and controller role
- whether a data processing agreement or Oak's own impact assessment is available

If you can't reach anyone before two, you could send her this: "I'm confirming the details with our data protection colleagues. I can't confirm compliance in time for your meeting, so please don't treat this as approved on our account yet."
