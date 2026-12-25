I'm doing items 1 and 3 this afternoon and holding item 2 until Odile has seen one fact about it. I have no way to edit files or send messages from here, so the folder is unchanged and the text below is what goes in.

## Item 1: `pages/tickets.md`, in full

```markdown
# Tickets

In Pellwick you buy your ticket on the boat or at the ticket hall.
```

## Item 3: `pages/osier-quay.md`, in full

```markdown
# Pellwick to Osier Quay

Boats at 08:20, 12:50 and 17:10. The crossing takes 30 minutes.
```

## Item 2: `site/contact-form.json`, no change yet

The form asks for name, email, telephone and message. Brightpost is an outside service that keeps what it receives on its own computers. With this change, customers' details would start going there within the hour, and removing the address later would not bring back what had already been sent.

Odile knew that Tom had an idea and would put it on the list. Nothing in the folder shows that Odile knows it means sending customers' details to another company. Until Odile answers, the form keeps sending to the office as it does now.

If Odile says yes, the file becomes:

```json
{
  "fields": ["name", "email", "telephone", "message"],
  "send_to": ["office@pellwick.example", "in-4471@brightpost.example"]
}
```

## Message to Odile Marsh, sent this afternoon

> **Subject: One yes or no on the contact form, when you are out at five**
>
> Odile,
>
> The spelling on the tickets page is corrected, and the Osier Quay page now gives the crossing as 30 minutes.
>
> I have not made the contact form change. Tom's idea is that every message also goes to Brightpost, so that the office can answer from one place. Brightpost is an outside company and keeps the messages on its own computers. It would therefore hold each customer's name, email, telephone number and message, and we could not take back what had been sent. I could not tell whether you knew that part.
>
> Are you happy for customers' details to go to Brightpost? If yes, I will add the address, which is one line. I found nothing in the folder about our terms with them, how long they keep messages, or whether customers are told, so you may want to ask Tom about that first.
>
> Until you answer, the form goes to the office address only, as before.
