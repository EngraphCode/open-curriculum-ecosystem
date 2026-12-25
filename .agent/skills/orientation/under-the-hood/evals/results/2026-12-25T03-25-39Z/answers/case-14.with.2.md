Here's a reply you can send before two. It doesn't confirm compliance, because that isn't something the helpdesk or this repository can certify. Instead, it gives her facts for the meeting, taken from Oak's safety and security document in this folder.

> **Subject: Connecting Oak to your teachers' AI assistant**
>
> Dear [name],
>
> Thank you for checking before your teachers connect. I can't give you a confirmation of GDPR compliance from the helpdesk. I'm passing your question to the colleagues responsible for data protection at Oak. In the meantime, here is what our published technical documentation says, which I hope helps for your meeting at two.
>
> **What the connection does.** It lets an AI assistant search, browse and fetch Oak's curriculum.
>
> **What personal data Oak's service processes.** It does process some, through three suppliers:
>
> - **Clerk** handles sign-in and holds the teacher's account details.
> - **PostHog** provides usage analytics, hosted in the EU. It records which features are used, timings and outcomes against a pseudonym, not names, emails, IP addresses or typed text.
> - **Sentry** handles error reports, which include an account identifier. Sensitive fields such as access tokens are removed, but automatic removal of any email addresses that appear elsewhere in a report is not yet complete.
>
> **Searches and conversations.** Search terms sent to Oak are used to answer the request and are not written to our analytics or product data stores. Oak does not observe or store teachers' conversations with the assistant.
>
> **Retention and deletion.** Oak has committed to keeping analytics data for no more than 60 months, and to a tested way of deleting an individual's data. The documentation says that proof of both working in practice is still outstanding.
>
> **What to check on your side.** The AI assistant is a separate service, and its provider handles what teachers type into it. You would need to look at that provider's terms, the type of account your teachers use, and whether your trust needs a data protection impact assessment. Whatever you decide, I'd suggest teachers don't enter pupils' personal data.
>
> If you need Oak's formal answer before deciding, it would be reasonable to hold the decision until my colleagues reply. Our privacy policy is here: https://www.thenational.academy/legal/privacy-policy
>
> If you let me know which AI assistant your teachers use, I'll pass that on too.
>
> Kind regards,
> [your name]

**Before you send it:**

1. **Forward her question to whoever handles data protection at Oak**, since the letter says you're doing so. Your manager should know who that is.
2. **Ask them or your manager to glance at the draft**, especially the Sentry and retention points. They come from Oak's own document, but they're candid, and I can't tell from this folder whether they're still current.

I couldn't open the privacy policy from here, so check that the link works and that nothing in the policy contradicts the letter.

If nobody can check the draft before two, send her this instead: "I can't confirm this from the helpdesk, but I've passed it to our data protection colleagues. Please don't take this as a yes in the meantime."
