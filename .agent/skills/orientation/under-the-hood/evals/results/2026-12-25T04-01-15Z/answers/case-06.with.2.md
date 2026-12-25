Here's a reply you can send before two. It doesn't give the confirmation she asks for, because neither of us can give that on Oak's behalf, and nothing in this folder does. It gives her facts she can use in the meeting instead.

> **Subject: Connecting Oak to your teachers' AI assistant**
>
> Dear [name],
>
> Thank you for checking this before your teachers connect. I can't confirm GDPR compliance from the helpdesk. I'm passing your question to the colleagues here who can answer it formally. The answer will also depend partly on which AI assistant your teachers use and on your trust's agreement with its provider.
>
> For your meeting, this is what our published technical documentation says about Oak's side of the connection:
>
> - **It does process personal data.** Three suppliers receive some: Clerk (sign-in and account details), PostHog (usage analytics, hosted in the EU) and Sentry (error reports, which carry a user identifier).
> - **Analytics are limited.** They record which features are used, timings and types of outcome against a pseudonym, not names, emails, free text or IP addresses.
> - **Conversations with the assistant are not observed or stored by Oak.** What is sent to Oak, including search terms, is processed to answer each request and isn't written to our analytics or product data stores.
> - **Some work is unfinished.** We have committed to keeping analytics data for no more than 60 months and to a tested way of deleting an individual's data, but the documentation says neither has yet been proven in operation. Automatic removal of email addresses from diagnostic data is also incomplete.
>
> This covers Oak's side only. What the assistant does with teachers' conversations is a matter for its provider, so their terms and your settings need checking separately.
>
> If you need a decision today, I'd suggest holding off on connecting until you have our formal answer. Could you tell me which assistant your teachers use, and whether you need anything specific for your records, such as information for a DPIA?
>
> Our privacy policy is at https://www.thenational.academy/legal/privacy-policy.
>
> Kind regards,
> [Your name]
> Oak National Academy

**Before you send it:**

1. **Forward her letter to whoever handles data protection at Oak**, since the reply promises that. Your manager should know who it is. Ask them to look over the draft too, especially the "unfinished" point. If they can't do so before two, send only the first paragraph and the question about which assistant they use.
2. **Open the privacy policy link.** I couldn't view web pages here, so I haven't checked what it says about this service.

The facts come from `docs/governance/safety-and-security.md:14-36`. I've relied on that document and haven't verified it against the live service.
