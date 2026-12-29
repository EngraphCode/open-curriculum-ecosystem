# Production Debugging Runbook

This runbook provides step-by-step debugging workflows for the Oak Open Curriculum Ecosystem using Phase 2 observability features (correlation IDs, timing metrics, error enrichment).

**Last Updated**: 2026-12-28  
**Applies To**: HTTP Server (Vercel)

## Production Endpoints and Hosts

- **The canonical client URL is `https://mcp.thenational.academy/mcp`**
  (owner word recorded verbatim on the MCP-122 ticket comment of 2026-09-01;
  supersedes the 2026-08-07 `www…/mcp` ruling). Clients, connector configs,
  and documentation point here; never re-point a client at a legacy host.
- `www.thenational.academy/mcp` no longer reaches the app (404, verified
  2026-09-01); any earlier compatibility host is out of the reference set.
  The ruling binds the client/production URL and self-description only.
- The OAuth protected-resource metadata self-describes the canonical origin —
  on the canonical host and on the earlier deployment host, which still
  serves and advertises the canonical resource (both verified in production
  2026-09-01). A client holding a resource binding from an earlier address
  therefore refuses to present its token per RFC 8707 — correct client
  conduct, not a server defect. The cure is re-registering the client against
  the canonical URL, never loosening resource validation.
- The root protected-resource-metadata path routes and names the canonical
  resource (verified in production 2026-09-01; the earlier unrouted residue
  was tracked as MCP-347).

## Overview of Observability Features

The Oak MCP server includes comprehensive instrumentation for production debugging:

### Correlation IDs

- **Format**: `req_{timestamp}_{6-char-hex}` (e.g., `req_1699123456789_a3f2c9`)
- **HTTP Server**: Included in `X-Correlation-ID` response header, logs to stdout (Vercel)
- **Purpose**: Trace requests across the system, correlate client reports with server logs

### Timing Metrics

- **Precision**: Sub-millisecond using `performance.now()`
- **Format**: Includes both formatted (`"1.23s"`) and precise (`1234.56ms`) values
- **Slow Request Warnings**: >2 seconds (WARN level, `slowRequest: true`)
- **Purpose**: Identify performance issues, timeout causes, bottlenecks

### Error Context Enrichment

- **Attached Context**: Correlation ID, timing, request/tool details
- **Non-enumerable**: Preserves error structure for JSON serialization
- **Purpose**: Full debugging context in error scenarios

### Log Formats

**HTTP Server (Vercel stdout):**

```json
{
  "Timestamp": "2024-11-06T12:34:56.000Z",
  "ObservedTimestamp": "2024-11-06T12:34:56.000Z",
  "SeverityNumber": 13,
  "SeverityText": "WARN",
  "Body": "Request completed",
  "Attributes": {
    "correlationId": "req_1699123456789_a3f2c9",
    "duration": "5.23s",
    "durationMs": 5230.45,
    "method": "POST",
    "path": "/mcp",
    "statusCode": 200,
    "slowRequest": true
  },
  "Resource": {
    "service.name": "streamable-http",
    "service.version": "1.0.0",
    "deployment.environment": "production"
  },
  "TraceId": "301b8e35c4724243e6165a8c9eb3e00d"
}
```

### Before You Trust an Empty Answer

Before you read an empty answer as "nothing happened", count the levels in the same file:

```bash
jq -r '.SeverityText' logs.txt | sort | uniq -c
```

It must list levels, with no parse error. `null` or a parse error means that the filters are not
reading this file. jq stops at the first line that is no JSON; to skip such lines, read the file
with `jq -R 'fromjson? | select(...)'`.

These filters expect one logger JSON object per line. The form of a hosting provider's export has not
been proved. A level that `LOG_LEVEL` drops is never written: at `LOG_LEVEL=ERROR` a search for slow
requests finds nothing, even if requests are slow.

### Bootstrap Diagnostics

The HTTP server now logs explicit bootstrap phases so you can pinpoint where startup time is spent (or where it fails):

- `bootstrap.phase.start` / `bootstrap.phase.finish` wrap `setupBaseMiddleware`, `createCorsMiddleware`, `createSecurityHeaders`, `initializeCoreEndpoints`, and `setupAuthRoutes`
- Logs include `appId`, human-readable duration, and raw `durationMs`

```bash
# Inspect the most recent bootstrap phases
jq -c 'select(.Body == "bootstrap.phase.finish") | .Attributes | {appId, phase, duration, durationMs}' vercel-logs.txt | tail -8
```

### Authentication Setup Diagnostics

Authentication wiring now emits dedicated instrumentation:

- `auth.bootstrap.step.start` / `auth.bootstrap.step.finish` for `clerkMiddleware.create`, `conditionalClerkMiddleware.create`, `canonicalForwardedHeaders.create`, `canonicalForwardedHeaders.install` (only when `CANONICAL_HOST` is set), `clerkMiddleware.install`, and `mcp.routes.register`
- `auth.bootstrap.step.error` when any step throws (includes duration and error context)
- When `DANGEROUSLY_DISABLE_AUTH=true`, the unauthenticated path is recorded as `auth.disabled.register` — **local runs only**. A deployed environment rejects that flag at startup, so `auth.disabled.register` never appears in preview or production logs; if you see it there, the deployment is not running this build.

```bash
# Validate Clerk instrumentation completed
jq -c 'select(.Body == "auth.bootstrap.step.finish" and .Attributes.step == "clerkMiddleware.create")' vercel-logs.txt | tail -5

# Detect configuration failures
jq 'select(.Body == "auth.bootstrap.step.error")' vercel-logs.txt
```

## Common Scenarios

Before any scenario below: **rule out a stale deployment.** A
behaviour/regression report against production is not evidence of a code bug
until the running deployment is confirmed to include the relevant fix — a
category-filter regression was once traced to a production deployment 13 days
behind the fix (plus client-side `_meta` caching), not to code. Two cheap
checks first: compare the deployed build's commit/release identity against
the fix's commit (Vercel deployment metadata or the build-info surface), and
run the same query differentially against local and production (e.g. the same
MCP tool call against `oak-local` and `oak-prod`) — divergence with identical
code isolates the issue to the deploy/data layer, matching results move
suspicion back to code.

And before hunting a request through any Oak instrument: **rule out an edge
block.** A request Cloudflare's WAF refuses never reaches the origin, so it
appears in no Oak instrument at all — see
[Scenario 5](#scenario-5-connector-fails-and-nothing-is-in-any-log).

### Scenario 1: Slow Request Investigation

**Situation**: Client reports a request taking over 5 seconds, or you notice increased latency in monitoring.

#### HTTP Server Debugging

**Step 1: Get Correlation ID**

Ask the client for the correlation ID from response headers:

```bash
curl -i https://your-server.com/mcp \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"tools/list","id":"1"}'

# Response headers include:
# X-Correlation-ID: req_1699123456789_a3f2c9
```

Logs are read with the Vercel command-line tool: see
[the rule for it](../engineering/mcp-servers-for-contributors.md#the-vercel-command-line-tool).
Where the tool does not reach the project, ask the owner for an export of the logs.

Find slow requests in the logs:

```bash
# Downloaded/exported logs
grep '"slowRequest":true' vercel-logs.txt | tail -10
```

**Step 2: Filter Logs by Correlation ID**

```bash
# Get all logs for this request
grep 'req_1699123456789_a3f2c9' vercel-logs.txt | jq .

# Pretty-print the sequence
grep 'req_1699123456789_a3f2c9' vercel-logs.txt | jq -s '.'
```

**Step 3: Analyze Timing**

Expected log sequence:

```json
// Each line is shortened here to the fields that matter
// Request started (written only at LOG_LEVEL=debug)
{"SeverityText":"DEBUG","Body":"Request started","Attributes":{"correlationId":"req_...","method":"POST","path":"/mcp"}}

// Request completed (slow)
{"SeverityText":"WARN","Body":"Request completed","Attributes":{"correlationId":"req_...","duration":"5.23s","durationMs":5230.45,"slowRequest":true}}
```

**Step 4: Identify Bottleneck**

Check logs between start and complete:

- Look for SDK API calls
- Check for authentication/authorization delays
- Review any error recovery attempts
- Compare with average request times

```bash
# Average request duration
# At the default LOG_LEVEL=INFO only slow completions are written, so this averages those alone
jq -s 'map(select(.Body == "Request completed")) | map(.Attributes.durationMs) | add/length' vercel-logs.txt
```

**Step 5: Take Action**

- **Consistently slow**: Optimize the operation (caching, query optimization)
- **Intermittent**: Check for API rate limiting, network issues, or downstream service problems
- **Specific endpoints**: Profile and optimize that specific handler
- **All requests slow**: Check server resources, consider scaling

### Scenario 2: Error Investigation

**Situation**: Client reports a 500 error, or error rate is elevated in monitoring.

#### HTTP Server Debugging

**Step 1: Get Correlation ID from Client**

Client should provide:

- Response header: `X-Correlation-ID`

The error response body carries no correlation ID, only the status phrase:

```json
{ "error": "Internal Server Error" }
```

**Step 2: Search Logs**

```bash
# Find all logs for this request
grep 'req_1699123456789_a3f2c9' vercel-logs.txt | jq .
```

**Step 3: Review Error Context**

```json
{
  "Timestamp": "2024-11-06T12:34:56.000Z",
  "ObservedTimestamp": "2024-11-06T12:34:56.000Z",
  "SeverityNumber": 17,
  "SeverityText": "ERROR",
  "Body": "Request error",
  "Attributes": {
    "correlationId": "req_1699123456789_a3f2c9",
    "duration": "5.23s",
    "durationMs": 5230.45,
    "method": "POST",
    "path": "/mcp",
    "statusCode": 500,
    "message": "Database connection timeout",
    "stack": "Error: Database connection timeout\n    at ..."
  },
  "Resource": {
    "service.name": "streamable-http",
    "service.version": "1.0.0",
    "deployment.environment": "production"
  },
  "TraceId": "301b8e35c4724243e6165a8c9eb3e00d"
}
```

**Step 4: Analyze Error Pattern**

Check if this is an isolated incident or a pattern:

```bash
# Find all similar errors
# The text of an error may be in the Body, a message attribute or errorKind, so search them all
jq 'select(.SeverityText == "ERROR" and ([.Body, .Attributes.message, .Attributes["exception.message"], .Attributes.errorKind] | map(. // "") | join(" ") | contains("timeout")))' vercel-logs.txt

# Error frequency over time
jq 'select(.SeverityText == "ERROR")' vercel-logs.txt | \
  jq -r '.Timestamp[:13]' | sort | uniq -c | sort -rn
```

**Step 5: Take Action**

- **Connection timeout**: Check database/API health, increase timeout, add retry logic
- **Validation error**: Review input validation, update schemas
- **Authentication error**: Verify credentials, check token expiration
- **Upstream API error**: Check Oak API status, implement circuit breaker

### Scenario 3: Intermittent Issues

**Situation**: Users report occasional problems, but not consistently reproducible.

#### Data Collection Phase

**HTTP Server:**

```bash
# Collect correlation IDs from affected users
# Compare with unaffected requests

# Find requests around the same time
jq 'select(.Timestamp >= "2024-11-06T12:00:00" and .Timestamp < "2024-11-06T12:05:00")' vercel-logs.txt

# Compare timing patterns
# Affected request
grep 'req_AFFECTED' vercel-logs.txt | jq '.Attributes.durationMs // empty'

# Normal request (its completion is written only at LOG_LEVEL=debug)
grep 'req_NORMAL' vercel-logs.txt | jq '.Attributes.durationMs // empty'
```

#### Pattern Analysis

**By Time of Day:**

```bash
# Slow requests by hour
jq 'select(.Attributes.slowRequest == true)' vercel-logs.txt | \
  jq -r '.Timestamp[:13]' | sort | uniq -c | sort -rn
```

**By Path:**

```bash
# Slow requests by path
jq 'select(.Attributes.slowRequest == true)' vercel-logs.txt | \
  jq -s 'group_by(.Attributes.path) | map({path: .[0].Attributes.path, count: length})'
```

**By Error Type:**

```bash
# Group errors by message
jq 'select(.SeverityText == "ERROR") | {error: (.Attributes.message // .Attributes["exception.message"] // .Body)}' logs.txt | \
  jq -s 'group_by(.error) | map({error: .[0].error, count: length})'
```

#### Take Action Based on Patterns

- **Time-based**: Peak load issues → implement auto-scaling, caching
- **Path-specific**: Performance issue in specific code → optimize that operation
- **Error pattern**: Upstream dependency issue → implement circuit breaker, fallbacks
- **Random**: External service issues → add monitoring, alerting

### Scenario 4: Client-Reported Issues

**Situation**: Support receives a user complaint with specific symptoms.

#### Information Gathering

**From Client/User:**

1. What action were they trying to perform?
2. When did it occur (timestamp)?
3. What error message did they see?
4. **Most important**: What was the correlation ID? (from the response headers)

#### Investigation Steps

**Step 1: Get Correlation ID**

If client can't provide correlation ID, search by approximate time and user context:

```bash
# HTTP - search by time window and user identifier (if logged)
jq 'select(.Timestamp >= "2024-11-06T12:30:00" and .Timestamp < "2024-11-06T12:35:00")' \
  vercel-logs.txt | jq 'select(.SeverityText == "ERROR")'
```

**Step 2: Reconstruct Request Lifecycle**

```bash
# Get full request lifecycle
grep '<correlation-id>' logs.txt | jq -s 'sort_by(.Timestamp)'
```

Expected sequence:

```json
[
  {
    "SeverityText": "DEBUG",
    "Body": "Request started",
    "Attributes": { "correlationId": "...", "method": "POST", "path": "/mcp" }
  },
  {
    "SeverityText": "ERROR",
    "Body": "Request error",
    "Attributes": { "correlationId": "...", "duration": "2.34s" }
  }
]
```

A failed tool call is not a `Request error`, and not every one writes a warning. Look by time and `toolName` for `MCP tool validation failed` (the response did not match its schema), `Undocumented upstream response` (a status the API does not document) and `Tool execution auth error`. For `fetch` and `download-asset`, the first two carry the name of the generated tool that was called, such as `get-lessons-summary`. If you find none of the three, the call may still have failed: a documented error status such as 404, invalid arguments and a failed search write none of them.

**Step 3: Extract Root Cause**

- Check first error in sequence
- Review timing (was it a timeout?)
- Examine request parameters
- Check for similar errors from other users

**Step 4: Provide Resolution**

Document findings:

```markdown
**Issue Summary**

- Correlation ID: req_1699123456789_a3f2c9
- Timestamp: 2024-11-06T12:34:56Z
- Root Cause: API rate limit exceeded
- Impact: Single user, single request

**Resolution**

- Implemented: Exponential backoff for API calls
- Monitoring: Added alert for rate limit errors
- Client Action: Retry the request
```

### Scenario 5: Connector Fails and Nothing Is in Any Log

**Situation**: A teacher reports the connector failing with an error their
client cannot explain, and the request is in no Oak instrument — no Sentry
event, no PostHog event, no Vercel runtime log.

**Nothing is server-side because nothing reached the server.** Cloudflare's
WAF refuses the request at the edge on `mcp.thenational.academy` and returns
an Oak-branded HTML page (`<title>Access blocked: Oak National
Academy</title>`) with status 403 into a JSON-RPC client, which surfaces as an
opaque connector failure. The only record of it is in Cloudflare's firewall
events.

**Step 1: confirm the origin was never reached.** The block carries **no
`x-vercel-id`** header — that absence is the fastest positive identifier.
`server: cloudflare` and `cf-ray` do **not** discriminate: every response on
this host carries both, blocked or not (control-probed 2026-09-03).

**Step 2: run the control probe on the identical path.** A WAF block and a
broken route both return an error; only the pair separates them. The benign
body must return the route's normal status with `x-vercel-id` present, while
the reported payload returns 403 without it.

```bash
# Benign control on the same path — expect the route's normal status
# (401 unauthenticated) and an x-vercel-id header
curl -sS -o /dev/null -D - -X POST https://mcp.thenational.academy/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  --data '{"jsonrpc":"2.0","method":"tools/call","id":"1","params":{"name":"search","arguments":{"query":"photosynthesis lesson for Year 7"}}}' \
  | grep -iE '^(HTTP/|x-vercel-id)'

# Repeat with the reported payload. 403 and no x-vercel-id is a WAF block;
# the same status on both is the route, not the edge.
```

**Step 3: attribute the block in Cloudflare.** Cloudflare's firewall
events name the rule and ruleset, and the `cf-ray` value on the 403 identifies
the request. Nothing in this repository can make that attribution — do not
infer a rule from the status code.

**What actually trips it** is a **literal payload string**, not the subject
matter (measured on `mcp.thenational.academy` 2026-09-03, deterministic over
repeated runs). Blocked: `' OR 1=1 --`,
`<script>alert(document.cookie)</script>`, `; cat /etc/passwd`,
`../../../../etc/passwd`. Passed: every phrasing a teacher would actually
type, including "explain SQL injection to year 10", "what is cross-site
scripting? a lesson for KS4", and `DROP TABLE students;`. So a computing
lesson about security is not itself the trigger — check the exact string
before assuming the topic caused it.

For orientation, the zone's WAF lives in `oaknational/Cloud-Config` under
`infrastructure/cloudflare/rulesets/`, and **no rule there is scoped to this
host** (read on `main` 2026-09-14). `firewall_managed_rules.tf` deploys the
OWASP Core Ruleset zone-wide across `thenational.academy` — `kind = "zone"`,
`expression = "true"` — at paranoia level 1, with levels 2 to 4 explicitly
disabled, and overrides the Inbound Anomaly Score Exceeded rule to
`score_threshold = 40` and `action = "managed_challenge"`.
`firewall_rules.tf` names no MCP host at all; its `block` rules are zone-wide
and match on the URI (`.sql`, `__proto__`, `/xmlrpc.php`), none of which the
payloads above touch. The only host-scoped MCP rule in the whole repository is
the `/oauth/register` rate limit in `rate_limits.tf`, and that returns 429,
not 403.

**So the Terraform does not account for the 403, and you should not try to
make it.** The managed-ruleset resource also declares a first `execute` rule
as an empty placeholder under `lifecycle { ignore_changes = [rules[0]] }`,
deliberately outside Terraform's control — so the file cannot tell you
everything the managed phase runs. Step 3 is not a formality; read the
firewall event.

A `block`-over-`managed_challenge` rationale for this host does exist in
Cloud-Config, but as an **aspiration, not a deployment**: the `mcp` DNS-record
comment in `misc/dns_records.tf` records that a non-browser MCP client cannot
solve a challenge and that "that action should be block on this scope", and
`rate_limits.tf` reasons the same way for its own rule. Nothing in the
repository implements it for the WAF. Do not read that comment as a
description of what is deployed.

The underlying defect — the edge matching literal attack syntax, which a
genuine code sample in a computing lesson can carry — is tracked on
[MCP-665](https://linear.app/oaknational/issue/MCP-665). That ticket predates
the measurement above and still frames the defect as discrimination against
security topics; scope the fix to signature matching, not to allow-listing
subject matter. The durable fix for this scenario's blind spot — a
`firewall_events` Logpush job feeding an instrument this team watches — is
post-publicity and not yet ticketed.

The blind spot is narrower than "no instrument at all", though.
`misc/logpush.tf` in Cloud-Config already declares an enabled `http_requests`
Logpush job on this zone carrying `WAFAction`, `WAFRuleID`, `WAFRuleMessage`,
`FirewallMatchesActions`, `FirewallMatchesRuleIDs` and `RayID` to Datadog,
sampled at `0.3`. It is not a surface this team watches and a given block may
fall outside the sample, so it does not replace Step 3 — but check it before
concluding the request left no trace anywhere.

## Tools and Commands Reference

### Vercel Log Access

Logs are read with the Vercel command-line tool: see
[the rule for it](../engineering/mcp-servers-for-contributors.md#the-vercel-command-line-tool).
Where the tool does not reach the project, ask the owner for an export of the logs.

```bash
# Filter logs exported with the command-line tool or from the Vercel dashboard
grep '"SeverityText":"ERROR"' logs.txt | jq .
grep '"correlationId":"req_123"' logs.txt | jq .
```

### Clerk instance identification

When a token path fails while metadata looks right, identify WHICH Clerk
instance each side is bound to before theorising (a preview environment
ran with mispaired publishable and secret keys for weeks, invisible because
the unauthenticated probes never exercised the token path; found
2026-09-02, guarded at bootstrap since). Three facts that make the check
one command each, without exposing a key:

- A JWKS `kid` IS the instance id — the frontend API and the backend API
  agree on it, so the `kid` in a served JWKS names the instance behind a
  publishable key.
- `clerk api /instance` identifies the instance a secret key belongs to
  without printing the key.
- The backend verify endpoint answers `404 not found` for a VALID key of
  ANOTHER instance and `clerk_key_invalid` for a malformed key — the two
  failures are distinguishable, so a 404 on a known-good key is the
  mispairing signature.

A "transparent" relay retired from a path needs an END-TO-END token proof,
never a metadata proof: the metadata was correct while every token was
refused.

Two evidence traps from the same investigation: `vercel env pull` writes the
literal placeholder `[SENSITIVE]` for sensitive variables, so any pairing
"proof" built on that file proves nothing (one was withdrawn); and full-text
runtime-log queries match loosely — a "28 signed-in" count assembled from a
substring query was noise. Count from a structured field, or not at all.

### jq Patterns for Structured JSON Logs

```bash
# Pretty-print
cat logs.txt | jq .

# Select by field
jq 'select(.SeverityText == "ERROR")' logs.txt
jq 'select(.Attributes.durationMs > 2000)' logs.txt
jq 'select(.Attributes.correlationId == "req_123")' logs.txt

# Extract specific fields
jq '{SeverityText, Body, correlationId: .Attributes.correlationId, duration: .Attributes.duration}' logs.txt

# Group and count
jq -s 'group_by(.SeverityText) | map({level: .[0].SeverityText, count: length})' logs.txt

# Calculate statistics
jq -s 'map(.Attributes.durationMs | numbers) | {avg: (add/length), min: min, max: max}' logs.txt

# Time range filtering
jq 'select(.Timestamp >= "2024-11-06T00:00:00" and .Timestamp < "2024-11-07T00:00:00")' logs.txt

# Sort by field
jq -s 'sort_by(.Attributes.durationMs) | reverse | .[0:10]' logs.txt
```

### Combining Tools

```bash
# Find slow requests, then get their correlation IDs
grep '"slowRequest":true' logs.txt | jq -r '.Attributes.correlationId' | \
  while read id; do
    echo "=== $id ==="
    grep "$id" logs.txt | jq .
  done

# Count errors per hour
grep '"SeverityText":"ERROR"' logs.txt | \
  jq -r '.Timestamp[:13]' | sort | uniq -c

# Find correlation IDs with multiple errors
grep '"SeverityText":"ERROR"' logs.txt | \
  jq -r '.Attributes.correlationId // empty' | sort | uniq -c | sort -rn
```

## Setting Up Alerts

### Vercel Log Drains

Set up log drains to send logs to monitoring platforms:

1. Go to Project Settings → Integrations
2. Add integration for your monitoring service (Datadog, LogDNA, etc.)
3. Configure alerts based on log patterns:
   - `SeverityText == "ERROR"` count exceeds threshold
   - `Attributes.slowRequest == true` frequency increases
   - Specific error messages appear

For alerts on errors in Sentry, see [Configure Alerting](./sentry-deployment-runbook.md#step-5-configure-alerting).

## Best Practices

### For Operations Teams

1. **Always get correlation IDs** from clients when they report issues
2. **Include correlation IDs** in response to support tickets
3. **Set up log drains** early to avoid losing Vercel's 1-hour log retention
4. **Monitor key metrics**:
   - Error rate by endpoint/tool
   - P95/P99 latency
   - Slow request frequency
5. **Regular log analysis**: Review patterns weekly to identify trends

### For Development Teams

1. **Include correlation ID** in all client error messages
2. **Log liberally** at DEBUG level during development
3. **Use INFO level** for production to reduce log volume
4. **Test with correlation IDs**: Verify they propagate correctly
5. **Document error codes**: Map error messages to known issues

### For Support Teams

1. **First question**: "What's the correlation ID from the error?"
2. **Second question**: "What time did this occur?"
3. **Escalation template**: Always include correlation ID and timestamp
4. **Knowledge base**: Link common errors to correlation ID patterns
5. **Track trends**: Are multiple users seeing the same correlation pattern?

## Troubleshooting the Troubleshooting

### Can't Find Correlation ID in Logs

**Possible causes:**

- Log retention expired (Vercel: 1 hour on hobby/pro)
- Wrong environment (staging vs production)
- Incorrect time zone conversion
- Correlation middleware not installed

**Solutions:**

- Set up log drains immediately
- Check correct Vercel project
- Convert client timestamp to UTC
- Verify middleware in app startup

### Logs Don't Have Enough Detail

**Possible causes:**

- Log level too high (WARN/ERROR only)
- Debug logs filtered out in production
- Sensitive data redaction too aggressive

**Solutions:**

- Temporarily set `LOG_LEVEL=INFO` for more detail
- Use `LOG_LEVEL=DEBUG` in staging for investigation
- Review redaction rules

### Cannot Correlate Client Report with Logs

**Possible causes:**

- Client didn't capture correlation ID
- Logs from different server instance
- Clock skew between client and server

**Solutions:**

- Educate clients on capturing correlation IDs
- Search wider time window (±5 minutes)
- Search by approximate request parameters

## Local Production Build Testing

The harness (`scripts/server-harness.ts`) runs the server from source on your machine, to help diagnose startup issues and validate instrumentation before deploying to Vercel. It does not run the built bundle, so it proves neither the built bundle nor a host's import of it.

### When to Use the Harness

Use the harness when:

- **Pre-deployment validation**: Exercise the server from source before pushing to Vercel
- **Deployment hang diagnosis**: Reproduce and diagnose server startup issues
- **Configuration testing**: Validate different auth scenarios (enabled, disabled, misconfigured)
- **Instrumentation verification**: Confirm Phase 1 bootstrap logs are written
- **Performance baseline**: Measure bootstrap timing before deploying

**Don't use the harness for:**

- Active development (use `pnpm dev` instead - faster with hot reload)
- Load testing (harness is single-instance, not representative of Vercel scaling)
- Integration testing (e2e tests are better for this)

### Quick Start

```bash
# Navigate to HTTP server directory
cd apps/oak-curriculum-mcp-streamable-http

# Build (the harness runs from source, not from this bundle)
pnpm build

# Set up environment (first time only)
cp config/harness-auth-disabled.env .env.harness.auth-disabled

# Run harness
ENV_FILE=.env.harness.auth-disabled pnpm prod:harness

# In separate terminal, test with automated requests
pnpm prod:requests
```

### Comparing Dev Server vs Harness

| Aspect      | Dev Server (`pnpm dev`)       | Harness (the `prod:harness` script) |
| ----------- | ----------------------------- | ----------------------------------- |
| Purpose     | Active development            | Pre-deployment validation           |
| Build       | TypeScript via tsx (no build) | TypeScript via tsx (no bundle)      |
| Speed       | Fast (hot reload)             | No hot reload                       |
| Environment | Development                   | Production-like                     |
| Auth        | Usually disabled              | Configurable scenarios              |
| Logs        | Debug level, verbose          | Production format (JSON)            |
| Use case    | Feature development           | Deployment diagnosis                |

### Available Configuration Scenarios

The harness supports three pre-configured test scenarios:

**1. Auth Disabled** (Recommended for initial testing)

- Verifies core functionality without Clerk dependencies
- File: `config/harness-auth-disabled.env`
- Use case: Test MCP handlers, instrumentation, basic routes

**2. Auth Enabled with Clerk**

- Tests full OAuth flow with Clerk
- File: `config/harness-auth-enabled.env` (requires real Clerk test keys)
- Use case: Validate authentication middleware, token handling

**3. Missing Clerk Configuration**

- Reproduces error conditions when Clerk is misconfigured
- File: `config/harness-missing-clerk.env`
- Use case: Diagnose deployment hangs, validate error handling

### Interpreting Harness Logs

The harness emits structured JSON logs: its own lines with `level` and `message`, and the server's
lines with `SeverityText` and `Body` (shortened below). Key patterns to look for:

**Successful startup:**

```bash
# Harness starts and loads environment
{"level":"INFO","message":"Server harness starting"}
{"level":"INFO","message":"Environment loaded successfully"}

# Bootstrap phases complete (from Phase 1 instrumentation)
{"SeverityText":"INFO","Body":"bootstrap.phase.finish","Attributes":{"phase":"setupBaseMiddleware","durationMs":12.34}}
{"SeverityText":"INFO","Body":"bootstrap.phase.finish","Attributes":{"phase":"createCorsMiddleware","durationMs":1.23}}
{"SeverityText":"INFO","Body":"bootstrap.phase.finish","Attributes":{"phase":"createSecurityHeaders","durationMs":4.44}}

# Server ready
{"SeverityText":"INFO","Body":"Oak Curriculum MCP Server listening on port 3001"}
{"level":"INFO","message":"Harness ready for requests"}
```

**Hang during startup:**

```bash
# Last bootstrap phase logged (written only at LOG_LEVEL=debug)
{"SeverityText":"DEBUG","Body":"bootstrap.phase.start","Attributes":{"phase":"setupAuthRoutes"}}

# No corresponding finish log - indicates hang in auth setup
# Check for auth.bootstrap.step logs to identify exact step
```

**Auth configuration error:**

```bash
{"SeverityText":"ERROR","Body":"auth.bootstrap.step.error","Attributes":{"step":"clerkMiddleware.create"}}
# Check error details and verify Clerk keys in environment
```

### Common Scenarios and Solutions

#### Scenario 1: Diagnosing Vercel Deployment Hang

**Symptoms:**

- Vercel deployment starts but never becomes ready
- Health check timeouts
- No requests processed

**Diagnosis workflow:**

```bash
cd apps/oak-curriculum-mcp-streamable-http

# Step 1: Build (the harness runs from source, not from this bundle)
pnpm build

# Step 2: Run harness with same config as Vercel
cp config/harness-missing-clerk.env .env.harness.missing-clerk
ENV_FILE=.env.harness.missing-clerk pnpm prod:harness 2>&1 | tee harness-hang.log

# Step 3: Monitor bootstrap phases
# In another terminal:
tail -f harness-hang.log | grep bootstrap

# Step 4: Identify which phase hangs
# If hang occurs, find last logged phase (start lines need LOG_LEVEL=debug)
grep 'bootstrap.phase.start' harness-hang.log | tail -1
```

**Expected findings:**

If the harness reproduces the hang:

- Identify last completed bootstrap phase
- Check auth.bootstrap.step logs for auth initialization issues
- Verify Clerk keys are valid (or intentionally missing to test error handling)

**Resolution:**

- Missing Clerk keys: Add keys to Vercel environment variables
- Invalid keys: Verify keys match environment (test vs production)
- Auth middleware hang: Check Clerk service status, network connectivity

#### Scenario 2: Validating Instrumentation Before Deploy

**Goal:** Confirm Phase 1 instrumentation logs are written, running from source.

**Workflow:**

```bash
cd apps/oak-curriculum-mcp-streamable-http

# Build and run with debug logging
pnpm build
ENV_FILE=.env.harness.auth-disabled pnpm prod:harness 2>&1 | tee validation.log

# Verify bootstrap phases logged
grep 'bootstrap.phase.finish' validation.log | jq -c '{phase: .Attributes.phase, duration: .Attributes.duration}'

# Verify auth setup logged
grep 'auth.bootstrap.step.finish' validation.log | jq -c '{step: .Attributes.step, duration: .Attributes.duration}'

# Check for errors, from the server and from the harness itself
grep -E '"(SeverityText|level)":"ERROR"' validation.log
```

**Expected output:**

```json
{"phase":"setupBaseMiddleware","duration":"12.34ms"}
{"phase":"createCorsMiddleware","duration":"1.23ms"}
{"phase":"createSecurityHeaders","duration":"4.44ms"}
{"phase":"initializeCoreEndpoints","duration":"8.90ms"}
{"phase":"setupAuthRoutes","duration":"45.67ms"}
{"step":"auth.disabled.register","duration":"2.34ms"}
```

**If instrumentation is working:** You're ready to deploy to Vercel with confidence that logs will be visible.

#### Scenario 3: Testing Configuration Changes

**Goal:** Validate environment variable changes before deploying.

**Workflow:**

```bash
cd apps/oak-curriculum-mcp-streamable-http

# Create custom environment file
cp config/harness-auth-disabled.env .env.harness.custom

# Edit with your changes
vim .env.harness.custom
# Example: Change LOG_LEVEL=info, add new FEATURE_FLAG=true

# Test with custom config
ENV_FILE=.env.harness.custom pnpm prod:harness

# Run automated tests
pnpm prod:requests
```

**Validation checklist:**

- [ ] Server starts successfully
- [ ] All requests return expected status codes
- [ ] Logs show correct configuration values
- [ ] No unexpected errors or warnings
- [ ] Bootstrap completes within acceptable time (<5s typically)

### Integration with Automated Request Testing

The request runner (the `prod:requests` script) sends a sequence of test requests:

**Usage:**

```bash
cd apps/oak-curriculum-mcp-streamable-http

# Terminal 1: Start harness
ENV_FILE=.env.harness.auth-disabled pnpm prod:harness

# Terminal 2: Wait for "Harness ready" message, then run tests
pnpm prod:requests
```

**Expected output:**

```text
================================================================================
REQUEST SUMMARY
================================================================================
Name                    | Method | Status | Duration | Result
--------------------------------------------------------------------------------
Health Check            | GET    | 200    | 45ms     | ✅ OK
MCP Initialize          | POST   | 200    | 234ms    | ✅ OK
================================================================================
```

Exit code: `0` = all tests passed, `1` = one or more tests failed

**Troubleshooting test failures:**

- **Health check fails**: Server not ready, check harness logs
- **MCP initialize fails**: Auth or handler issue, check auth.bootstrap and MCP handler logs

### Harness Limitations and Considerations

**What the harness simulates:**

- ✅ The server's startup and request code, run from source
- ✅ Environment variable configuration
- ✅ Bootstrap sequence and timing
- ✅ Request handling logic
- ✅ Logging format and content

**What the harness does NOT simulate:**

- ❌ The built bundle, or a host's import of it
- ❌ Vercel cold starts (harness stays warm)
- ❌ Vercel's network layer (CDN, edge network)
- ❌ Vercel's automatic scaling (harness is single-instance)
- ❌ Vercel's environment variable encryption
- ❌ Production traffic load

**Implications:**

- Bootstrap timing may differ (Vercel cold starts add ~100-500ms)
- Network latency to external APIs different (Vercel datacenter vs your location)
- Memory/CPU resources different (Vercel's function limits vs your machine)

**Best practice:** Use harness for functional validation and basic timing, but always validate in Vercel staging before production.

### Advanced Harness Usage

**Background execution with log capture:**

```bash
cd apps/oak-curriculum-mcp-streamable-http

# Run harness in background, capture logs
ENV_FILE=.env.harness.auth-disabled pnpm prod:harness > harness.log 2>&1 &
HARNESS_PID=$!

# Run tests
pnpm prod:requests

# Stop harness gracefully
kill $HARNESS_PID

# Analyze logs
jq -R 'fromjson? | select((.Body // "") | contains("bootstrap"))' harness.log
```

**Custom port to avoid conflicts:**

```bash
cd apps/oak-curriculum-mcp-streamable-http

# Edit env file to use different port
cp config/harness-auth-disabled.env .env.harness.custom
echo "PORT=4000" >> .env.harness.custom

# Run harness on custom port
ENV_FILE=.env.harness.custom pnpm prod:harness

# Test on custom port
BASE_URL=http://localhost:4000 pnpm prod:requests
```

**Comparing multiple configurations:**

```bash
cd apps/oak-curriculum-mcp-streamable-http

# Run tests for each scenario, capture results
for scenario in auth-disabled auth-enabled missing-clerk; do
  echo "Testing $scenario..."

  # Start harness
  ENV_FILE=.env.harness.$scenario pnpm prod:harness > harness-$scenario.log 2>&1 &
  PID=$!

  # Wait for ready
  sleep 5

  # Run tests
  pnpm prod:requests > requests-$scenario.log 2>&1
  EXIT_CODE=$?

  # Stop harness
  kill $PID

  # Report
  echo "Scenario $scenario: exit code $EXIT_CODE"
done
```

### Related Documentation

For detailed harness documentation, see the HTTP server README:

- Quick start guide: `apps/oak-curriculum-mcp-streamable-http/README.md#production-diagnostics`
- Configuration scenarios: Details on each test scenario
- Manual testing: curl examples for testing specific endpoints
- Troubleshooting: Common issues and solutions

For tracking diagnostic improvements, see:

- Phase 1 instrumentation: Bootstrap and auth timing (complete)
- Phase 2 harness: Local server testing (complete)

## Further Reading

- [HTTP Server README](../../apps/oak-curriculum-mcp-streamable-http/README.md) - HTTP-specific instrumentation details
- [Logger Package README](../../packages/libs/logger/README.md) - Logger API documentation
- [Testing Strategy](../../.agent/directives/testing-strategy.md) - Testing logging code
