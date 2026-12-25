I wouldn't send her a yes: nothing in this folder supports a blanket confirmation, and part of the answer depends on her trust and its AI assistant. This reply gives her what she can use at two:

> **Subject: Connecting Oak to your teachers' AI assistant**
>
> Dear [name],
>
> Thank you for checking before your teachers connect. I can't give you a blanket confirmation of GDPR compliance, because that also depends on which AI assistant you use, your agreement with its provider and how your staff use it. I can tell you what Oak's side does with personal data.
>
> The connection lets the assistant search and fetch Oak's curriculum materials. Three companies process personal data for us:
>
> - **Clerk** handles sign-in and holds teachers' account details.
> - **PostHog** provides usage analytics, hosted in the EU. It records which features are used, timings and types of outcome against a pseudonym, not names, emails, IP addresses or anything teachers type. This still counts as personal data.
> - **Sentry** handles error reports, which carry a teacher's account ID.
>
> What a teacher's assistant sends us, including search terms, is used to answer the request and isn't saved in our analytics or product databases. We don't see or store their conversations with the assistant. The assistant's provider will handle those under its own terms.
>
> Some work is unfinished. We have committed to keeping analytics data for no more than 60 months and to being able to delete an individual's data, but have yet to demonstrate either in operation. Automatic removal of email addresses from error reports is also incomplete.
>
> For your meeting, I'd suggest checking:
>
> 1. whether the trust has approved this assistant, and on what terms
> 2. where its provider stores conversations, for how long, and whether it trains on them
> 3. whether you need a data protection impact assessment (DPIA), or an update to an existing one
> 4. whether staff know not to enter pupils' personal information
>
> Our privacy policy is at https://www.thenational.academy/legal/privacy-policy. If you tell me which assistant you use and what else you need for your records, I'll take any further questions to our data protection colleagues.
>
> Kind regards,
> [Your name]
> Oak National Academy

**Before you send it,** ask whoever handles data protection at Oak to approve it, especially the "unfinished" paragraph. The facts come from `docs/governance/safety-and-security.md`, which is undated in what I read, so ask if those points are still open. I haven't checked the live service or opened the privacy policy.

If they can't reply before two, you could send this holding note:

> Dear [name], I can't confirm GDPR compliance as a blanket statement, and I'm checking the details of Oak's data handling with colleagues. Please treat this as an open question at your meeting. It would help to know which AI assistant your teachers use.
