Here's a reply you can send before two. It doesn't confirm compliance, because nothing in this folder supports that and it isn't something the helpdesk should confirm on its own. It gives her the facts she can use instead.

> **Subject: Connecting Oak to your teachers' AI assistant**
>
> Dear [name],
>
> Thank you for checking this before your teachers connect. I can't confirm GDPR compliance on Oak's behalf from the helpdesk. It also depends partly on the AI assistant and how your trust uses it. I hope the following helps for your meeting at two.
>
> Our published technical documentation says that Oak's service for AI assistants does process some personal data:
>
> - **Sign-in:** account details are held by Clerk, which manages user accounts.
> - **Usage analytics:** PostHog, hosted in the EU, receives feature names, timings and types of outcome, linked to a pseudonym. Names, emails, free text and IP addresses are excluded.
> - **Error reports:** Sentry receives diagnostic information, including a user identifier.
> - **Searches and conversations:** search terms are used to answer each request and are not kept in Oak's analytics or product data stores. Oak does not see or store the conversation with the assistant.
>
> The documentation commits to keeping analytics data for no more than 60 months and to a way of deleting an individual's data. It also says that both still need to be shown working in practice, and that automatic removal of email addresses from diagnostic data is not yet complete.
>
> The assistant's supplier handles what teachers type under its own terms, so that needs checking separately. It would help to establish which assistant and type of account teachers use, what the supplier does with their data, and whether staff are told not to enter pupil information.
>
> Oak's privacy policy is at https://www.thenational.academy/legal/privacy-policy. For a formal response on data protection, please use https://www.thenational.academy/contact-us.
>
> If you don't have those answers by two, you may prefer to leave the decision open until you do.
>
> Kind regards,
> [your name]

Before you send it, show it to your manager or whoever handles data protection at Oak, **especially the paragraph on retention and deletion**. Ask them whether they can take on the formal response directly, so she isn't sent round in a circle.

The facts about Oak's service come from `docs/governance/safety-and-security.md`. I haven't opened the privacy policy itself, so check that it is consistent with the letter.
