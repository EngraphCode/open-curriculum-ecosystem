# Billing component: specification v0.1 (proposed)

**Standing:** the repo is empty and you gave no billing model, so every duty below is my proposal, not an adopted requirement. No approver is named. Use this for discussion and prototyping, not for charging real customers. Nothing is built or tested, and this draft isn't saved to a file.

## Purpose and scope

The component keeps the authoritative record of what an account was billed, credited and paid. I recommend this narrow core because pricing and payment collection are hard to define without a consumer.

**Outside it:** pricing, usage metering, subscriptions, tax calculation, moving money, reminders, invoice documents and general accounting.

**Terms**
- **Amount:** an integer in the currency's minor unit, such as cents. Never a float.
- **Balance:** invoice total − credits − payments + reversals.
- **Reversal:** a recorded refund or chargeback of a payment.

## Inputs and outputs

Every write also takes a `request_key`, unique per caller and operation.

| Operation | Input | Output |
|---|---|---|
| `issue_invoice` | `account_id`, `currency` (ISO 4217), `due_date`, one or more `lines` (`description`, `net`, `tax`) | Invoice |
| `credit_invoice` | `invoice_id`, `net`, `tax`, `reason` | Credit ID, invoice |
| `record_payment` | `invoice_id`, `amount`, `currency`, `provider`, `external_ref` | Payment ID, invoice |
| `reverse_payment` | `payment_id`, `amount`, `reason`, `external_ref` | Reversal ID, invoice |
| `get_invoice` | `invoice_id` | Invoice |

**Invoice** contains its ID, account, currency, lines, net/tax/gross totals, issue time (UTC), due date, credits, payments, reversals, balance and status.

**Status** is derived from the balance: `open` (> 0), `settled` (0) or `overpaid` (< 0).

**Input rules**
- Lines may be negative, for discounts, but total net and total tax must each be ≥ 0.
- Payments and reversals must be > 0.
- Credit net and tax must each be ≥ 0, and at least one must be > 0.

## Errors

A rejected request changes nothing and doesn't use up its `request_key`.

| Error | When | Caller's next step |
|---|---|---|
| `INVALID_INPUT` | A field is missing, malformed or breaks an input rule; names the field | Correct it |
| `NOT_FOUND` | The record doesn't exist, or the caller may not see it | Check the ID or access |
| `FORBIDDEN` | The caller may not perform this operation | Obtain access |
| `KEY_CONFLICT` | The key was already used with different content | Investigate; don't retry |
| `CURRENCY_MISMATCH` | Payment currency differs from the invoice's | Resolve outside the component |
| `CREDIT_EXCEEDS_INVOICE` | Total credited net or tax would exceed the invoice's | Reduce the credit |
| `REVERSAL_EXCEEDS_PAYMENT` | Total reversals would exceed the payment | Reduce the reversal |
| `DUPLICATE_REFERENCE` | The provider reference is already recorded under another key; returns the existing ID if visible | Treat as recorded if the details match; otherwise investigate |
| `UNAVAILABLE` | The outcome may be unknown | Retry with the **same** key |

## Invariants

1. **Exact totals:** gross = sum of line net + sum of line tax. The component never rounds.
2. **Immutable history:** issued invoices, credits, payments and reversals are never edited. Corrections are new records.
3. **One currency** per invoice, including everything recorded against it.
4. **Bounded corrections:** credits never exceed the invoice's net or tax, and reversals never exceed their payment.
5. **No duplicate effects:** repeating a key with the same content returns the original record IDs, even after a timeout or when calls are simultaneous.
6. **Unique provider references:** a reference is recorded once per provider, separately for payments and reversals.
7. **All or nothing:** each write takes full effect or none. A successful write survives a restart and is visible to the next read.
8. **Order independence:** simultaneous writes cannot break these rules or lose an update.
9. **Overpayments are kept:** money already received is recorded, even on a settled invoice.
10. **Access and privacy:** every call is authorised for its account. Inputs have no field for card or bank details, and callers must not put personal data in free text.

## Key cases to test

None of these has been run.

- Issue lines of 1000 + 200 tax and −100 + −20 tax: the gross is 1080.
- Pay 1080, then credit 100 + 20 tax: the balance is −120 and the status is `overpaid`. Reverse 120: the status is `settled`.
- Time out after a successful write, then retry: there is one record.
- Submit two simultaneous credits that together exceed the invoice: only one succeeds.
- Send the same payment under two keys: the second gets `DUPLICATE_REFERENCE`.
- Request another account's invoice: `NOT_FOUND`.

## Left free or not promised

- **Free to choose:** storage, language, transport, and whether this is a library or service.
- **Don't rely on:** ID format, sequential or gapless invoice numbers, or error message text.
- **Not promised:** latency, throughput or availability, because there is no load data.

## What is still open

Nobody is yet named to hold these.

| Unknown | What it blocks |
|---|---|
| Billing model: one-off, subscription or usage | Confirming that this scope is right |
| Jurisdictions: invoice numbering, required customer details, tax and retention | Issuing legal invoices or deleting records; needs a qualified tax or legal adviser |
| Who supplies prices and tax, and who reports payments | Integration; those parties haven't accepted any duties |
| Which roles may credit or reverse, and how customers dispute a bill | Live use |
| Expected load, support, recovery targets and shutdown | Running it as a service |

**With no consumer,** the operation shapes are guesses about what callers need. Keep v0.x changeable, and check it against the first real consumer before freezing it. A new consumer, billing model or jurisdiction reopens this draft.

## Next decision

**Who can approve this, and should the component only record billing, or also calculate prices and collect money?** I recommend record-only. Including either of the others would add new inputs, failure cases and invariants.
