The reply doesn't confirm GDPR compliance, because nothing I've read supports that and it isn't something the helpdesk should declare. Instead, it gives her facts she can use at two.

> **Subject: Connecting Oak to your teachers' AI assistant**
>
> Dear [name],
>
> Thank you for checking before your teachers connect. I can't give you a confirmation of GDPR compliance from the helpdesk. It also depends partly on the AI assistant and how your trust uses it. I'm passing your question to colleagues responsible for data protection at Oak. In the meantime, I hope this helps with your meeting.
>
> The connection lets an AI assistant search and fetch Oak's curriculum materials. Our published technical documentation says that the service does process some personal data, through three suppliers:
>
> - **Clerk** handles sign-in and holds account details.
> - **PostHog**, hosted in the EU, handles usage analytics: which features are used, timings and outcomes, linked to a pseudonym. Names, emails, free text and IP addresses are excluded.
> - **Sentry** handles error reports, which include a user identifier. Automatic removal of any email addresses that might appear in these reports is not yet complete.
>
> Search terms and other request content are used to answer each request, and are not written to Oak's analytics or product data stores. Oak does not see or store teachers' conversations with the assistant.
>
> For the analytics data, Oak has committed to keeping it for no more than 60 months and to a tested way of deleting an individual's data. The documentation says neither has yet been fully demonstrated in operation.
>
> The AI assistant is a separate service, with its own terms and handling of what teachers type. For your meeting, I'd suggest establishing:
>
> - which assistant teachers use, and whether through trust or personal accounts
> - what its provider does with conversations, including storage, location and model training
> - whether your trust needs a data protection impact assessment
> - what teachers should be told about not entering pupils' personal data
>
> If a decision can wait, you may prefer to hold it until you have our colleagues' reply.
>
> Our privacy policy: https://www.thenational.academy/legal/privacy-policy
> About the connection: https://www.thenational.academy/ai-plugin
>
> Kind regards,
> [your name]
> Oak National Academy

**Before you send it:** forward her question to whoever handles data protection at Oak, as the letter says you're doing so. If you can reach them before two, ask them to glance at the supplier and retention details too. If you can't, cut everything from "Our published technical documentation" through "demonstrated in operation" and send the rest.

Those details come from `docs/governance/safety-and-security.md` in your folder. I haven't opened the two web pages, so check that the privacy policy agrees with the letter.
