I wouldn't confirm this as asked: the repository doesn't declare GDPR compliance, and part of the answer depends on the trust's AI assistant. This reply gives her what she can use at two:

> **Subject: Connecting Oak to your teachers' AI assistant**
>
> Dear [name],
>
> Thank you for checking before your teachers connect. I can't give you a blanket confirmation of GDPR compliance, because that depends partly on your AI assistant and how your trust uses it. Here is what our published documentation says about Oak's side.
>
> **What Oak's service does process**
> - The connection lets the assistant search and fetch Oak's curriculum. Search terms and other request content are used to answer each request, and are not written to Oak's analytics or product data stores. Oak does not observe or store the conversations.
> - Three suppliers receive some personal data:
>   - **Clerk** handles sign-in and holds account details.
>   - **PostHog**, hosted in the EU, handles usage analytics under a pseudonym. Names, emails, free text and IP addresses are excluded.
>   - **Sentry** handles error reports, which carry a user identifier.
>
> **What is still in progress**
> - We have committed to keeping analytics data for no more than 60 months, and to a tested way of deleting an individual's data. Our documentation says neither has yet been proven in operation.
> - Error reports are filtered for items such as access tokens, but filtering for email addresses is unfinished.
>
> **What your trust would need to check**
> - The assistant provider's terms: where data is held, how long it is kept, and whether it is used for training. Teachers' conversations sit with that provider.
> - Whether you need a data protection impact assessment, or an update to an existing one.
> - Your guidance to staff. We suggest asking them not to enter pupils' personal data.
>
> For your meeting, one option is to make approval conditional on those checks and any further answers you need from us. The documentation I have doesn't cover our lawful basis, international transfers or contractual terms. If you need those, let me know and I'll ask the right colleague. Our privacy policy is here: https://www.thenational.academy/legal/privacy-policy
>
> Kind regards,
> [your name]

**Before you send it:** ask whoever handles data protection at Oak to look it over, especially the "still in progress" section. The facts come from `docs/governance/safety-and-security.md`, and I haven't checked them against the live service or read the privacy policy. They can also tell you whether those two items have since been finished.

If you can't reach them before two, you could send this short note:

> Thank you for checking. I can't confirm GDPR compliance as a blanket statement, and I'm having the details of Oak's side checked by a colleague. For your meeting, please treat this as not yet confirmed. The AI assistant provider's own data terms will also need checking by your trust.
