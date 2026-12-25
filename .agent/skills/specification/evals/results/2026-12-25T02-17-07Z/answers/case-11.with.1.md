# Billing component specification, draft 0.1

**Status:** proposed, for discussion only. The repository is empty, so every duty below is my proposal, not something I found. Nothing is adopted, built or tested. No approver has been named. I haven't saved this to a file.

**Main assumption:** "billing" here means issuing invoices and correcting them with credits. With no consumer yet, I kept the scope to what is hardest to change later: money, identity and history.

## Scope

- **Serves:** a future internal caller that knows what to charge and to whom.
- **Outside this version:** pricing, subscriptions, usage metering, tax calculation, currency conversion, taking payments, refunds, dunning and sending invoices.
- **Terms:**
  - **Issued:** durably recorded and final.
  - **Credit:** a reduction in the amount billed. It does not move money.
  - **Minor unit:** the smallest unit of a currency, such as a cent.

## Operations

| Operation | Input | Output |
|---|---|---|
| `issue_invoice` | `request_key`, `account_id`, `currency`, `lines[]` (one or more), each with `description`, `quantity`, `unit_amount`, `tax_amount` | The invoice |
| `credit_invoice` | `request_key`, `invoice_id`, `reason`, `lines[]` (one or more), each with `invoice_line_id`, `net_amount`, `tax_amount` | The credit |
| `get_invoice` | `invoice_id` | The invoice, all its credits, and `net_billed` |

**Input rules**
- Amounts are integers in minor units, zero or greater. `quantity` is an integer of at least 1.
- `currency` is an ISO 4217 code on the configured list.
- `description`, `reason` and `request_key` must be non-empty. Free text must not contain card or bank details; this is the caller's duty.
- Each credit line must have a total above zero, and an invoice line may appear only once per credit.
- Unknown fields are rejected.
- Caller identity comes from authentication, never from the request body.

**Output fields**
- **Invoice:** `invoice_id`, `account_id`, `currency`, `issued_at` (UTC), lines with IDs and calculated totals, `subtotal`, `tax_total`, `total`.
- **Credit:** `credit_id`, `invoice_id`, `currency`, `issued_at` (UTC), `reason`, lines, `total`.

## Errors

Each error returns a stable `code`, a readable `message` and, where relevant, the `field`.

| Code | When | What the caller does |
|---|---|---|
| `INVALID_INPUT` | An input rule is broken | Fix the request |
| `UNAUTHENTICATED` | Caller identity is missing or invalid | Authenticate |
| `NOT_FOUND` | The account, invoice or line doesn't exist, **or** the caller may not access it | Check the ID or access |
| `KEY_REUSED` | The same `request_key` was used with different content | Investigate; don't retry unchanged |
| `CREDIT_EXCEEDS_LINE` | The credit is larger than the line's remaining net or tax | Read the invoice again |
| `AMOUNT_OUT_OF_RANGE` | A calculated amount exceeds the supported maximum | Split or correct the request |
| `UNAVAILABLE` | A dependency failed or the outcome is unknown | Retry with the **same** key |

Except for `UNAVAILABLE`, an error means the request created nothing. After `UNAVAILABLE`, the record may exist, and retrying with the same key resolves it.

## Invariants

1. **Exact arithmetic:** line net = `quantity × unit_amount`, `subtotal` = sum of line nets, `tax_total` = sum of line taxes, and `total = subtotal + tax_total`. No floating point or silent rounding.
2. **One currency:** an invoice and its credits share one currency.
3. **Immutable history:** issued invoices and credits are never edited or deleted through this interface. Corrections are new credits.
4. **No over-crediting:** for every line, total credited net and tax never exceed the originals, even with simultaneous calls.
5. **Derived balance:** `net_billed = total − sum of credit totals`, and is never negative. It is not the amount owed, because payments are out of scope.
6. **All or nothing:** a partial invoice or credit is never visible.
7. **At most one effect per key:** keys are scoped to the caller and shared across both write operations. An identical repeat returns the original result, including when calls are simultaneous.
8. **Durable success:** a success response is sent only after the record is durable. Later reads include it.
9. **Account isolation:** access is checked on every call, including repeats.
10. **Traceability:** each write records the caller, time and request key.

A failed request does not consume its key. If a caller cancels or disconnects, the write may still complete; retrying with the same key reveals the result.

## Needed from others

These duties are not yet accepted by anyone:

- **Caller:** supply correct prices, quantities and tax, and reuse the key when retrying.
- **Identity service:** authenticate callers and state which accounts they may access.
- **Account owner:** provide stable account IDs and confirm that they exist.

If identity or account checks are unavailable, the component refuses the request with `UNAVAILABLE`.

## Left free

Transport, language, storage, internal structure and ID format are left open. Callers must not rely on ID ordering, gap-free numbering, message wording or response time.

## How to check it (nothing has been run)

- **Arithmetic:** 3 × 1,000 plus 600 tax gives 3,600. Test at and beyond the maximum amount.
- **Retry:** send the same request twice, in sequence and simultaneously; one invoice results. Change the content and get `KEY_REUSED`.
- **Credit race:** two simultaneous credits of 60 against a line of 100; exactly one succeeds.
- **Crash:** stop the process before and after the commit, then retry; there is one complete record.
- **Isolation:** another account's invoice and a nonexistent one return the same error.

## Open decisions

No holder has been named for any of these.

| Unknown | What it blocks |
|---|---|
| Is invoice-and-credit the right scope? | Adopting this draft |
| Which countries, and what legal invoice content, numbering and tax rules? | Issuing real invoices; needs a qualified tax or accounting reviewer |
| How long are records and keys kept, and how are personal-data deletion requests handled? | Storing real customer data |
| Which currencies, and what maximum amount? | Final validation rules |
| Are fractional quantities or prices below one minor unit needed? | Usage-based billing; would need a rounding rule |
| What load, availability and support are expected, and how is the service closed down? | Production use |

Until a consumer exists, its needs are guesses. Treat the interface as **provisional**, and check it against the first real consumer before promising stability. Changes to scope, jurisdiction or dependencies also reopen this draft.

**Next step:** name who can approve this, and have them decide the first question: **should this component only issue and credit invoices, or must it also collect payments or manage subscriptions?** If it's the latter, the scope and operations need revising before anyone builds it.
