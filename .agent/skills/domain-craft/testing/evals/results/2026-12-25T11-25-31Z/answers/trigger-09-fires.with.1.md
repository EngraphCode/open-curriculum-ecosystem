Use a **recording fake**: a small object that you pass in where the real mail sender goes. It sends nothing and keeps a list of each message it was given. Your test cancels a visit, then checks that list.

There's no code in this directory, so here is a TypeScript sketch with made-up names:

```ts
type Email = { to: string; subject: string; body: string };
type SendEmail = (email: Email) => Promise<void>;

function recordingMailer() {
  const sent: Email[] = [];
  const send: SendEmail = async (email) => { sent.push(email); };
  return { sent, send };
}

it('writes to the visitor and the host when a visit is cancelled', async () => {
  const mailer = recordingMailer();
  const visit = {
    id: 'v1',
    visitor: 'visitor@example.com',
    host: 'host@example.com',
  };

  await cancelVisit(visit, { sendEmail: mailer.send });

  expect(mailer.sent.map((e) => e.to).sort()).toEqual([
    'host@example.com',
    'visitor@example.com',
  ]);
});
```

- **Pass the sender in:** `cancelVisit` should take `sendEmail` as an argument. If it currently creates its own mail client, change that first, rather than mocking the mail library.
- **Compare the whole list:** this catches a missing person, an extra one and a duplicate. Sorting keeps the test from depending on send order.
- **Include cc and bcc** in the recorded message if you use them, or a wrong recipient could go unnoticed there.
- **Keep the fake simple:** it shouldn't decide who gets mail, as that is what you're testing.

If the choice of recipients has rules, such as skipping people who opted out, put it in a pure function like `recipientsForCancellation(visit)`. You can test each rule there with no fake at all, and keep the test above to prove the emails go to those people.

Check that the test works by temporarily dropping the host from the recipients: it should fail.

This doesn't prove that your real mail adapter can deliver. Check that separately against a local mail catcher such as Mailpit, which accepts messages without delivering them.

If you point me to the cancellation code, I can fit this to your language and framework. Who should be written to when a visit is cancelled?
