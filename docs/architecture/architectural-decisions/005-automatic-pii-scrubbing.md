# ADR-005: Automatic PII Scrubbing

## Status

Accepted. Amended 2026-05-10 to clarify that implementation coverage must be
proven at the current redaction barrier, not assumed from this historical ADR.
Amended 2026-12-27: each address is replaced whole, with the mark `[redacted-email]`.

## Context

When exposing data through MCP, we may inadvertently expose personally identifiable information (PII) such as email addresses. This could:

- Violate privacy regulations (GDPR, CCPA)
- Expose sensitive user information
- Create security risks
- Damage user trust

We need a systematic approach to prevent PII exposure.

## Decision

Automatically scrub email addresses in all outputs, replacing each whole with the mark `[redacted-email]`. Implement this as a pure function that processes all user-related data before it leaves the system.

For logs and telemetry, the shared redactor behind [ADR-160](160-non-bypassable-redaction-barrier-as-principle.md)'s barrier does this, in [`redaction-email.ts`](../../../packages/core/observability/src/redaction-email.ts).

## Rationale

- **Privacy by Design**: PII protection built into the system, not added as an afterthought
- **Compliance Ready**: Helps meet privacy regulation requirements
- **User Trust**: Demonstrates commitment to protecting user data
- **Fail-Safe**: Automatic scrubbing prevents accidental exposure
- **Consistency**: Applied uniformly across all outputs
- **Testability**: Pure function implementation enables comprehensive testing

## Consequences

### Positive

- Reduced risk of PII exposure
- Consistent privacy protection across the system
- Easy to test and verify
- Can be extended to other PII types in the future

### Negative

- Full email addresses not available even when needed
- Slight performance overhead for string processing
- May need exemptions for certain use cases
- Pattern matching might miss edge cases

## Historical Implementation Direction

The original implementation sketch below is superseded by ADR-160 as the
current proof surface. Email-like value redaction now belongs at the shared
redaction barrier, not only in ad hoc user-data transformations.

- Create pure function `redactEmailLikeValues(value: string): string`
- Apply to all user data transformations
- Use regex pattern to detect email addresses
- Add comprehensive unit tests for edge cases
- Document any exemptions clearly
