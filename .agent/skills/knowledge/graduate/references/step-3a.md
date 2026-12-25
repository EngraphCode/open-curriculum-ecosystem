# Graduate: step 3a, the gates on rotating comms events

Part of [the `graduate` skill](../SKILL-CANONICAL.md). Read this at step 3a, before any comms event is deleted or moved
to the archive, and before a declared watermark is trusted.

3a. **Rotate comms events by class, and only after extraction** (PDR-094; ADR-199 §"Retention of local state events" is
the rule).

- An event whose knowledge has been extracted is deleted. A lesson can span several events, so keep any event whose set
  may still hold one. An event from which nothing was extracted moves to `comms-archive/`.
- **The archive does not lower the bar for extraction.** It licenses no "later" and no thinner sweep. It is no buffer,
  and nobody owes it curation. An archived event is deleted only as ADR-199 says.

**Three gates, none negotiable,** hold for every move and every deletion. Run them by hand, since the
`comms-archive-move` program still asks for a ledger of events (MCP-185):

1. **Watermark.** An event goes only when a recorded sweep covers it: the pass's own record says "swept through T", the
   event's `created_at` is at or before T, and it is past its class window. An event in quarantine is named by itself
   and stays live until it is resolved. Keep no ledger of single events.
2. **Provenance.** `pnpm --filter @oaknational/agent-tools comms-provenance-check` reports 0 violations: no event that a
   permanent doc cites leaves the live stream without an inline quote or an entry in the digest.
3. **Class window.** Nothing in its window goes, absorbed or not.

   | Class | Window |
   | --- | --- |
   | Heartbeat | 48 hours, once the cadence aggregate has been extracted |
   | Coordination and directed | 7 days |
   | Diagnostic, test, noise | none, once the body has been read |
   | Research-precious | until graduated |

**What a sweep reads.** Never classify by title alone. Read the bodies of a sample that always includes every
lane-closed, owner-word and directed event and every over-length body. What the last pass found sizes this one's depth,
and lowers no bar.

**A record is true of the checkout that ran it,** since the events are untracked. Before you trust a declared watermark,
count the live and archived events on your own checkout, and run the moves there under the three gates again.

**Before each batch,** broadcast a one-line rotation notice: live watchers will see missing files, and the notice tells
them why. `shared-comms-log.md` is generated, so provenance belongs to the events and never to the log.
