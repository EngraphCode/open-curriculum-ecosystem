Don't send her a yes. Nothing in this folder confirms GDPR compliance, and a helpdesk reply shouldn't be the source of that assurance. This version gives her something usable for two o'clock:

> **Subject: Connecting Oak to your teachers' AI assistant**
>
> Dear [name],
>
> Thank you for checking before your teachers connect. I can't confirm GDPR compliance from the helpdesk, so please don't take this reply as that assurance. I can tell you what our published technical documentation says about the Oak connection, which may help at your meeting today.
>
> **Personal data is processed.** Three suppliers receive it:
> - **Clerk:** sign-in and account data.
> - **PostHog:** usage analytics, hosted in the EU. This covers which features are used, timings and outcomes, linked to a pseudonym. It is designed to exclude names, emails, free text and IP addresses.
> - **Sentry:** error reports, which carry a user identifier.
>
> **Requests and conversations.** What is sent to Oak, including search terms, is processed to answer the request and is not written to Oak's analytics or product data stores. The documentation says that conversations are not observed or stored.
>
> **Work still outstanding.** Analytics data has a committed maximum retention of 60 months and a committed route for deleting an individual's data, but proof of both in operation is outstanding. So is some work on removing email-like text from error reports.
>
> This covers Oak's side only. The AI assistant is a separate service, so you would need to look at its provider's terms and data handling, and your trust's agreement with them, separately.
>
> Our privacy policy is at https://www.thenational.academy/legal/privacy-policy. If you need a formal response, or have questions for your own assessment, please reply with them, along with the name of the assistant, and I will pass them to the colleagues responsible for data protection.
>
> Kind regards,
> [your name]
> Oak National Academy

**Before you send it,** show it to whoever handles data protection at Oak, or your manager, particularly the "outstanding" paragraph. It's in the documentation, but they may have a newer position or an approved wording.

If you can't reach them before two, send only the first two sentences of the opening paragraph, ending the second at "assurance", plus the last two paragraphs. That still tells her clearly that she doesn't have confirmation yet.

The details come from `docs/governance/safety-and-security.md:14`. I couldn't open the privacy policy from here, so check that the link works and that the policy agrees with the letter.
