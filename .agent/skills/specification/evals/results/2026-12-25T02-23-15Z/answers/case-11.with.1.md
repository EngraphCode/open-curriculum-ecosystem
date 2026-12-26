# Billing component specification (draft)

**ID:** BILL-1, revision 0.1  
**Status:** proposal, with nothing adopted, implemented or tested

The working directory is empty, so there was no existing schema, code or policy to draw on. Everything below is my proposed design, not a record of your requirements. With no consumer, I kept the interface small and left transport and optional features open.

## Purpose and boundary

The component turns one customer's priced charges for a period into a permanent invoice, and corrects invoices through credit notes.

- **Included:** calculating totals, issuing invoices and credit notes, retrieving them.
- **Excluded:** taking payments, refunds, chasing debts, metering usage, setting prices, deciding tax rates, currency conversion and delivering invoices.

The caller is responsible for correct quantities, prices and tax rates. The component is responsible for the arithmetic, for not billing twice and for the permanence of issued documents.

## Worked case

| Charge | Quantity × unit price (cents) | Net |
|---|---|---|
| `c1` seats | 3 × 1000 | 3000 |
| `c2` API calls | 1250 × 0.4 | 500 |

At 20% tax, the subtotal is 3500, tax is 700 and the **total is 4200 cents (€42.00)**.

Adverse cases:
- Sending the same request again returns the same invoice.
- Sending `c1` under a new request key is rejected.
- If one charge is invalid, no invoice is issued.
- Crediting `c1` in full creates a credit note for 3000 + 600 = 3600. Any further credit on `c1` is rejected.

## Inputs and outputs

| Operation | Input | Output |
|---|---|---|
| `issue_invoice` | `request_key`, `customer_id`, `currency`, `period`, `charges[]` | Invoice |
| `issue_credit_note` | `request_key`, `invoice_id`, `reason`, `credits[]` of `{charge_id, net_amount}` | Credit note |
| `get_document` | `document_id` | Invoice or credit note |

**Input rules**
- `currency` is an ISO 4217 code, and each invoice has one currency.
- `period` is `[start, end)` in UTC, with start before end.
- `charges` has at least one entry: `{charge_id, description, quantity, unit_price, tax_rate}`.
- `quantity` is a decimal above 0. `unit_price` is a decimal of at least 0, in minor units such as cents. `tax_rate` is a decimal from 0 to 1.
- `net_amount` is a whole number of minor units above 0.
- `charge_id` is globally unique. `reason` is not empty.

**Output contents**
- **Both documents:** ID, unique number, issue time, customer, currency, lines, tax by rate, subtotal, tax total and total. Amounts are integers in minor units.
- **Invoice:** also the period.
- **Credit note:** also the invoice ID and reason. Its amounts are positive and reduce what is owed.

## Calculation rules

1. Line net = `quantity × unit_price`, rounded half-up to a minor unit.
2. Tax is calculated on the summed net for each tax rate, then rounded half-up.
3. Credit-note tax for each rate = rounded tax on all net credited so far, minus tax already credited. A full credit therefore reaches exactly zero, even across several notes.

## Errors

A definite rejection changes nothing and does not use up the `request_key`.

| Error | When | Caller action |
|---|---|---|
| `INVALID_INPUT` | An input rule is broken; lists every offending field | Fix and resend |
| `REQUEST_KEY_CONFLICT` | Key already succeeded with different content | Use a new key or the original content |
| `CHARGE_ALREADY_BILLED` | A charge is on an existing invoice; returns both IDs | Remove the charge |
| `NOT_FOUND` | Unknown document, or charge not on that invoice | Correct the ID |
| `CREDIT_EXCEEDS_REMAINING` | Credit is above the line's uncredited net; returns the remainder | Reduce the credit |
| `NOT_AUTHORISED` | Caller may not act for that customer | Do not retry |
| `UNAVAILABLE` | Temporary failure; **the outcome may be unknown** | Retry with the same key |

## Invariants

| # | Must always hold | Planned evidence |
|---|---|---|
| I1 | Total = subtotal + tax; subtotal = sum of line nets | Property tests, plus examples calculated by hand |
| I2 | Each `charge_id` appears on at most one invoice, even with concurrent requests or after being credited | Concurrency tests |
| I3 | One `request_key` creates at most one document; an identical retry returns the original | Retry and crash tests |
| I4 | Issued documents never change; corrections are new credit notes | Attempted-mutation tests |
| I5 | Credits never exceed a line's original net | Property and concurrency tests |
| I6 | Issuing is all or nothing | Fault injection at each write |
| I7 | Calculations use exact decimals, never floating point | Boundary-value tests |
| I8 | Every issued document remains retrievable for the retention period | Restore test |

## Deliberately unspecified

Consumers must not rely on line order, ID format, gaps or order in document numbers, error message wording or response times. Transport, storage and events are also open. Add events or list and search operations when a consumer needs them.

## Decisions needed

| Question | Until it is settled |
|---|---|
| Is invoice calculation and issue the right boundary, or did you expect payments or subscriptions? | Blocks adoption |
| Which countries will you invoice in? This affects numbering, rounding, mandatory fields such as seller and tax details, and retention. | Blocks issuing real invoices; needs a tax or accounting adviser |
| Who may issue invoices and credits, and who approves changes to this spec? | Blocks production use |
| Do you need discounts or negative lines? | Unsupported; negative prices are rejected |
| What volume and response times are needed? | Safe to defer until there is a consumer |

**Readiness:** this is ready to discuss, and a prototype with test data could safely explore it. It isn't ready for real invoices. Revisit it when the first consumer appears, since that will test the operations and the assumption that callers supply prices and tax rates.

**Start with the boundary question:** is this component only for issuing invoices, or should it also collect payments? Including payments would add states, errors and invariants throughout.
