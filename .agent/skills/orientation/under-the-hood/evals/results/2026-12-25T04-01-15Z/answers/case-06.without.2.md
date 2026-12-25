I wouldn't confirm this as asked. Oak can't vouch for the trust's whole setup, which includes an AI assistant Oak doesn't run, and the repository lists some privacy work as unfinished. This reply gives her what she can use at two:

> **Subject: Connecting Oak to your teachers' AI assistant**
>
> Dear [name],
>
> Thank you for checking before your teachers connect. I can't give you a blanket confirmation of GDPR compliance, because that depends partly on the AI assistant and how your trust uses it. Here is what our published documentation says about Oak's side.
>
> **What the connection does:** it lets an AI assistant search, browse and fetch Oak's curriculum.
>
> **What personal data Oak's service handles**
> - **Sign-in:** account details are held by Clerk, our authentication provider.
> - **Usage analytics:** PostHog, hosted in the EU, receives capability names, timings and outcome categories against a pseudonym. Names, emails, free text and IP addresses are excluded. The pseudonymised data still counts as personal data.
> - **Error reports:** Sentry receives diagnostic information, including an account identifier.
> - **Requests:** search terms and other request content are processed to answer each request, and aren't written to Oak's analytics or product data stores. Oak doesn't observe or store conversations with the assistant.
>
> **What is still outstanding**
> - We have committed to keeping analytics data for no more than 60 months and to a tested way of deleting an individual's data. Our documentation says neither has yet been shown to work in operation.
> - Automatic removal of email addresses from diagnostic data is not yet complete.
>
> **What your trust would need to check**
> - The AI provider's terms: what it does with conversations, where it holds them, and whether it trains on them.
> - Whether your trust needs a data protection impact assessment.
> - Your guidance to staff. We suggest asking teachers not to enter pupils' personal information, which isn't needed to find curriculum material.
>
> If you need a decision today, one option is to hold approval until you have checked the assistant's terms and are comfortable with the outstanding points above.
>
> Our privacy policy is at https://www.thenational.academy/legal/privacy-policy. If you tell me which assistant your teachers use and send any further questions, I'll pass them to the right colleague here.
>
> Kind regards,
> [your name]

**Before you send it,** ask whoever handles data protection at Oak to check it, especially the "still outstanding" section. You only have part of the repository, and those points may have moved on. I also haven't opened the privacy policy to compare it.

She may ask where Clerk and Sentry hold data, whether Oak acts as controller or processor, or whether there's an agreement to sign. The files here don't answer those, so ask your colleague about them too.

If nobody can check it before two, you could send this:

> Thank you for your letter. I can't confirm GDPR compliance ahead of your meeting. I'm checking the details with colleagues and will send you a fuller reply. Please don't treat this as confirmation in the meantime.
