The reply below doesn't give her the yes she asked for. Our documentation doesn't claim GDPR compliance and lists some unfinished work, and part of the answer depends on her trust's AI assistant. It does give her enough to take into the meeting.

> **Subject: Connecting Oak to your teachers' AI assistant**
>
> Dear [name],
>
> Thank you for checking this before your teachers connect. I can't give you a blanket confirmation of GDPR compliance. Part of the answer depends on the AI assistant your teachers use and how your trust uses it. On Oak's side, I can tell you what our published documentation says.
>
> **What the connection does:** it lets an AI assistant search, browse and fetch Oak's curriculum.
>
> **What personal data Oak's service handles:** it does process some, through three suppliers:
>
> - **Clerk** handles sign-in and holds teachers' account details.
> - **PostHog**, hosted in the EU, handles usage analytics. It records which features are used, timings and types of outcome against a pseudonym. Names, emails, free text and IP addresses are excluded.
> - **Sentry** handles error reports, which include the user's Clerk ID.
>
> **What teachers type:** Oak processes the content of requests sent to it, including search terms, in order to answer them. It does not write that content to its analytics or product data stores, and does not observe or store conversations with the assistant.
>
> **What is still unfinished:**
>
> - We have committed to keeping analytics data for no more than 60 months and to a tested way of deleting an individual's data. Neither has yet been shown working in practice.
> - Automatic removal of email addresses from diagnostic data is not yet complete.
>
> **What your trust would need to check:** the assistant's provider handles your teachers' conversations separately from Oak. I'd look at your agreement with that provider, where it stores data, how long it keeps it, and whether it uses it for training. I'd also suggest telling teachers not to enter pupils' personal data, as finding curriculum material doesn't require it.
>
> If the decision can't wait for more detail, one option this afternoon is to hold approval until you have checked the provider's terms and are satisfied with the unfinished points above.
>
> Our privacy policy is at https://www.thenational.academy/legal/privacy-policy. If you need anything further for your assessment, such as supplier terms or where Clerk and Sentry store data, please reply and I will pass your questions to the right colleagues.
>
> Kind regards,
> [your name]
> Oak National Academy

**Before you send it,** ask whoever handles data protection at Oak to look it over, especially the "still unfinished" section. My source is `docs/governance/safety-and-security.md`, and your colleague may know of progress since it was written. I only had the documents in this folder, so I haven't checked the running service or read the privacy policy.

If nobody can review it before two, you could send this holding note:

> Thank you for checking first. I can't confirm GDPR compliance as a blanket statement: Oak's service does process some personal data, and part of the answer depends on your AI assistant's provider. I'm having the details checked by a colleague and will send them on. Until then, I'd suggest not treating this as confirmed at your two o'clock meeting.
