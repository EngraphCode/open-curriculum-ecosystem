// Signed self-authored disposition replies posted through the shared owner
// credential carry the PDR-027 identity-tuple signature ("— <name> (<hex6>)")
// on their FINAL line; they are not review evidence and must not pollute the
// expected-reviewer set. The check is two linear probes, not one ambiguous
// regex (S8786 backtracking).
// The canonical parenthesised field is the BARE session_id_prefix (the join
// key — pr-lifecycle SKILL); the optional `-hex3` arm additionally tolerates
// the MCP-145 display token a seat may paste from a rendered surface (the id
// tail can be uppercase: stored ids are lowercase but externally-parsed
// blocks are rendered verbatim). The prefix arm deliberately stays exactly
// six lowercase hex and is NEVER widened toward the schema-unbounded prefix
// domain: a false POSITIVE here is silently destructive — it removes the
// reply from body-tally evidence (settlement.ts) and, most dangerously,
// drops its author from the expected-reviewer set (expected-reviewers.ts),
// which can settle a round without a real reviewer — while a false NEGATIVE
// costs one extra expected reviewer and one wrong body-tally evidence line —
// so the ratified non-hex, uppercase-prefix, and hyphen-bearing-prefix rows
// (the 2a token table in tests/collaboration-state/visual-disambiguator.unit.test.ts) are
// deliberate non-matches, and this stays a predicate, never an extractor
// (the token is non-injective; no decode of it can be correct). On a bot's
// leg a signed self-reply is read as any other body. On a leg a request of a
// person made, it neither answers the request nor satisfies the leg: the
// shared owner credential posts it under a person's login, and it is the
// agent's word, not that person's review.
const SIGNATURE_SUFFIX = /\([0-9a-f]{6}(?:-[0-9a-fA-F]{3})?\)$/u;

/**
 * Whether a review body is the agent's own signed reply: its final line opens
 * with an em-dash and ends with the identity-tuple signature.
 *
 * @param body - The review's body.
 */
export function isSignedSelfReply(body: string): boolean {
  const lastLine = (body.trimEnd().split('\n').at(-1) ?? '').trim();
  return lastLine.startsWith('—') && SIGNATURE_SUFFIX.test(lastLine);
}
