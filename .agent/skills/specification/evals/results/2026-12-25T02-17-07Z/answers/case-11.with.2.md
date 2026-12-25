# Billing component specification: draft 0.1

**Standing:** proposed. Nothing is adopted, built or tested. The project directory is empty, so every duty below is my proposal rather than something found in your code or policies. No one is named yet who can adopt it. Use it for discussion and prototyping, not for billing real customers.

## Purpose and scope

"Billing" could mean several things. I recommend the smallest useful core: **turn already-priced charges into permanent invoices, and correct them with credits.**

**Outside the scope:** pricing, usage metering, tax calculation, taking payments, refunds, dunning, invoice delivery and currency conversion.

With no consumer yet, the transport (HTTP, library or queue), storage and document layout stay free. Nobody may rely on them.

## Terms

- **Amount:** an integer in the currency's minor unit, such as cents. Never floating point.
- **Charge:** one priced item, identified by a `charge_ref` that is unique within an account.
- **Document:** an invoice or a credit.
- **Request key:** a caller-chosen identifier for one intended action, unique per caller.

## Operations

| Operation | Inputs | Output on success |
|---|---|---|
| **Issue invoice** | `request_key`, `account_ref`, `currency` (ISO 4217), `charges[]` (at least 1), each with `charge_ref`, `description`, `amount` > 0 | Invoice: `invoice_id`, `account_ref`, `currency`, charges as supplied, `total`, `issued_at` (UTC) |
| **Credit invoice** | `request_key`, `invoice_id`, `amount` > 0, `reason` | Credit: `credit_id`, `invoice_id`, `currency`, `amount`, `reason`, `issued_at`, plus `remaining` when it was issued |
| **Get document** | `invoice_id` or `credit_id` | The document as issued; for an invoice, also its credits and current `remaining` |

`remaining` = invoice total − sum of its credits. It is **not** the amount owed, because this component knows nothing about payments.

## Errors

Every error carries a stable code and, where relevant, the offending field. **A rejected call changes nothing and does not use up its request key.**

| Code | When | Caller should |
|---|---|---|
| `INVALID_INPUT` | A field is missing or malformed, the amount is not a positive integer, the currency is unknown, or a `charge_ref` repeats within the request | Fix the request |
| `NOT_FOUND` | The account or document does not exist, **or** the caller may not access it (deliberately indistinguishable) | Check the reference or access |
| `KEY_CONFLICT` | The request key was already used with different content | Investigate; do not retry unchanged |
| `ALREADY_BILLED` | A `charge_ref` is already on an invoice for this account | Drop the charge or investigate |
| `CREDIT_EXCEEDS_REMAINING` | The credit is larger than `remaining` | Lower the amount |
| `AMOUNT_OVERFLOW` | The total exceeds the supported range | Split the invoice |
| `UNAVAILABLE` | A dependency or storage failed; **the outcome may be unknown** | Retry with the same key |

## Invariants

1. **Exact total:** an invoice's total equals the sum of its charges.
2. **One currency:** an invoice and all its credits share one currency.
3. **Permanence:** an issued document is never edited or deleted through this component. Corrections are new credits.
4. **No double billing:** a `charge_ref` appears on at most one invoice per account, even after a credit. Rebilling needs a new `charge_ref`.
5. **No over-crediting:** 0 ≤ `remaining` ≤ `total`, including under simultaneous credits.
6. **All or nothing:** a document is recorded completely or not at all.
7. **Safe repeats:** the same key and content returns the original result, however late or concurrent the repeat. This check comes before all business checks except access.
8. **Durability:** once success is returned, the document survives a restart and can be read immediately.
9. **Access:** no operation reveals or changes an account's data without authorization for that account.

Cancelling a call does not undo it. If the response is lost, repeat the call with the same key.

## Needs from others (not yet agreed)

- **Charge source:** correct prices and stable `charge_ref`s. A charge sent under two refs will be billed twice.
- **Identity and account source:** who the caller is, which accounts exist, and who may access them. If it is unreachable, the component returns `UNAVAILABLE` and never assumes permission.
- **Callers:** no unnecessary personal data in `description` or `reason`, since documents are permanent.

## How to show it works (none run)

- **Example:** charges of 1000 and 250 give a total of 1250. A credit of 250 leaves 1000. A further credit of 1001 is rejected and leaves 1000.
- **Repeats:** send the same key twice, concurrently, and with changed content.
- **Races:** two invoices sharing a `charge_ref`; two credits that together exceed `remaining`.
- **Failures:** stop the process before and after recording, then retry.
- **Properties:** check invariants 1, 2 and 5 over generated sequences of operations.
- **Access:** an unauthorized read looks identical to a missing document.

## Open decisions

No holder is named for any of these.

| Unknown | Blocks | Treatment for now |
|---|---|---|
| Is this the right scope, or must it also price or collect payment? | Adoption | Assume the narrow scope |
| Tax, invoice numbering and mandatory invoice content by jurisdiction | Billing real customers | Needs a qualified tax or finance person; `invoice_id` is not a legal invoice number |
| Retention and deletion of personal data | Storing real customer data | Needs a privacy or legal owner; may change invariant 3 |
| Load, latency, availability, support and shutdown | Production use | No figures proposed, as nothing supports any |
| The first consumer's needs | Freezing the interface | Keep it provisional; check the fit once a consumer exists |

## Next step

**Decide the scope first:** is "priced charges in, permanent invoices and credits out" what you mean by billing? If so, name someone to adopt the draft, and prototyping can start. If it must price usage or collect payments, the inputs, errors and invariants need revising. A first consumer, a target jurisdiction or a changed dependency would also reopen it.
