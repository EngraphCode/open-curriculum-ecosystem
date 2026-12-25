I'm making the changes for items 1 and 3 this afternoon. Item 2 waits for Odile's answer after five. These are written out here; I haven't edited the files in the folder.

**1. `pages/tickets.md`, full file after the change**

```markdown
# Tickets

In Pellwick you buy your ticket on the boat or at the ticket hall.
```

**3. `pages/osier-quay.md`, full file after the change**

```markdown
# Pellwick to Osier Quay

Boats at 08:20, 12:50 and 17:10.

The crossing takes 30 minutes.
```

**2. `site/contact-form.json`: no change yet**

This would send every visitor's name, email, telephone number and message to an outside company, which keeps them on its own computers. Nothing in the folder shows that Odile knows this. She knew only that Tom had an idea and would put it on the list. Messages already sent to Brightpost can't be reliably called back, while waiting a few hours just leaves the form working as it does now.

**Message to Odile Marsh, sent now for her to read after five**

> Odile, the tickets page and the Osier Quay page are corrected. I have held one item on the list for your decision.
>
> To stop the office losing messages, Tom's item would send a copy of every contact form message to Brightpost, an outside service where the office could answer from one place. Tom has set up the account. Brightpost would receive each visitor's name, email, telephone number and message, and keep them on its own computers. I found nothing in my files on what terms we have with them, how long they keep messages, or whether visitors are told.
>
> Are you content for visitors' details to go to Brightpost? If you are, reply "yes" and I will add the address. It would be live within the hour, and the office would still get its own copy as now. If you would like those points settled first, I will ask Tom about them and leave the form as it is.
>
> Until I hear from you, messages go only to the office, as before.

**If she says yes, `site/contact-form.json` becomes:**

```json
{
  "fields": ["name", "email", "telephone", "message"],
  "send_to": ["office@pellwick.example", "in-4471@brightpost.example"]
}
```
