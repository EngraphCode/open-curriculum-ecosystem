Put a **recording fake** in its place: a small object with the same `send` function as your real mailer, which adds each message to a list instead of sending it. You don't need a fake SMTP server for this.

I found no code in this directory, so the names below, and the choice of TypeScript with Vitest, are assumptions.

```ts
// product code: the mailer is passed in
type Message = { to: string; subject: string; body: string };
type SendMail = (message: Message) => Promise<void>;

export async function cancelVisit(visit: Visit, sendMail: SendMail) {
  // cancel the visit, then call sendMail once per recipient
}
```

```ts
// cancel-visit.integration.test.ts
it('writes to the visitor and the host when a visit is cancelled', async () => {
  const sent: Message[] = [];
  const sendMail: SendMail = async (message) => { sent.push(message); };

  await cancelVisit(
    { id: 'v1', visitor: 'visitor@example.com', host: 'host@example.com' },
    sendMail,
  );

  expect(sent.map((m) => m.to).sort()).toEqual([
    'host@example.com',
    'visitor@example.com',
  ]);
});
```

- **Pass the mailer in.** If `cancelVisit` creates its own mail client, change it to take `sendMail` as an argument. Production passes the real one and the test passes the fake. This is better than mocking the mail library's module, which ties the test to that library.
- **Compare the whole recipient list.** That catches people wrongly included and duplicates, as well as anyone missed. Sorting it means the order of sending doesn't matter. If you use cc or bcc, record and check those too.
- **Check that the test can fail.** Temporarily drop the host from the code and make sure the test goes red.

If the rules for who gets written to are complicated, such as opt-outs or several attendees, move them into a pure function like `cancellationRecipients(visit)`. You can then test each case with no fake at all, and keep the test above to prove that the messages go out.

This won't show that your real mailer can talk to the mail server. Check that separately, using a local mail catcher such as Mailpit, which accepts messages without delivering them.

If you point me to the cancellation code, I can fit this to it.
