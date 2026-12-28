# Operational Debugging

Detailed operational documentation for the Oak Curriculum MCP HTTP server.

## Before You Trust an Empty Answer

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

## Request Tracing with Correlation IDs

The HTTP server automatically generates unique correlation IDs for each request to enable end-to-end request tracing and debugging.

### How it works

- Each incoming request receives a unique correlation ID in the format `req_{timestamp}_{randomHex}` (e.g., `req_1699123456789_a3f2c9`)
- If a client provides an `X-Correlation-ID` header, that ID is preserved and reused
- The correlation ID is included in the `X-Correlation-ID` response header
- All logs for a request include the correlation ID, making it easy to trace request flows

### Using correlation IDs

**Making a request:**

```bash
curl -i http://localhost:3333/healthz
# Response includes: X-Correlation-ID: req_1699123456789_a3f2c9
```

**Providing your own correlation ID:**

```bash
curl -i -H "X-Correlation-ID: my-trace-123" http://localhost:3333/healthz
# Response includes: X-Correlation-ID: my-trace-123
```

**Debugging with correlation IDs:**

1. Find the correlation ID from the response header or logs
2. Filter server logs by that correlation ID
3. See all operations for that specific request

**Example log filtering:**

```bash
# If logs are in stdout (Vercel):
grep "req_1699123456789_a3f2c9" logs.txt

# If using structured logging (JSON), filter by .Attributes.correlationId
```

### Benefits

- **Distributed tracing**: Track requests across multiple services
- **Debugging**: Quickly find all logs related to a specific request
- **Error investigation**: Trace the full context of errors
- **Performance analysis**: Measure request latency by following correlation IDs

## Request Timing

All HTTP requests are automatically timed and logged with duration information. Slow requests (>2 seconds) are logged at WARN level for easy identification.

### How it works

- Every request starts a high-precision timer when received
- Duration is logged when the response completes
- Timing data includes both formatted ("1.23s") and precise (1234.56ms) values
- Slow requests are automatically flagged with `slowRequest: true`

### Example logs

**Normal request** (DEBUG level):

```json
{
  "Timestamp": "2024-11-06T12:34:56.789Z",
  "ObservedTimestamp": "2024-11-06T12:34:56.789Z",
  "SeverityNumber": 5,
  "SeverityText": "DEBUG",
  "Body": "Request completed",
  "Attributes": {
    "correlationId": "req_1699123456789_a3f2c9",
    "duration": "145ms",
    "durationMs": 145.23,
    "method": "POST",
    "path": "/mcp",
    "statusCode": 200
  },
  "Resource": {
    "service.name": "streamable-http",
    "service.version": "1.0.0",
    "deployment.environment": "production"
  }
}
```

**Slow request** (WARN level):

```json
{
  "Timestamp": "2024-11-06T12:34:56.789Z",
  "ObservedTimestamp": "2024-11-06T12:34:56.789Z",
  "SeverityNumber": 13,
  "SeverityText": "WARN",
  "Body": "Request completed",
  "Attributes": {
    "correlationId": "req_1699123456790_b4e3d0",
    "duration": "2.34s",
    "durationMs": 2340.12,
    "method": "POST",
    "path": "/mcp",
    "statusCode": 200,
    "slowRequest": true
  },
  "Resource": {
    "service.name": "streamable-http",
    "service.version": "1.0.0",
    "deployment.environment": "production"
  }
}
```

### Filtering and analyzing timing logs

**Find all slow requests:**

```bash
# Using grep
grep '"slowRequest":true' logs/server.log

# Using jq for better formatting
grep '"slowRequest":true' logs/server.log | jq .
```

**Find requests over 1 second:**

```bash
jq 'select(.Attributes.durationMs > 1000)' logs/server.log
```

**Average request duration:**

```bash
# At LOG_LEVEL=INFO or WARN only slow request completions are written
jq -s 'map(select(.Body == "Request completed") | .Attributes.durationMs) | add/length' logs/server.log
```

**Find slowest requests:**

```bash
jq -s 'sort_by(.Attributes.durationMs) | reverse | .[0:10]' logs/server.log
```

## Runtime Bootstrap Diagnostics

The server emits structured diagnostics while building the Express app so you can identify which stage is slow or failing in production.

- `bootstrap.phase.start` / `bootstrap.phase.finish` – wraps key startup phases (`setupBaseMiddleware`, `createCorsMiddleware`, `createSecurityHeaders`, `initializeCoreEndpoints`, `setupAuthRoutes`)
- `auth.bootstrap.step.start` / `auth.bootstrap.step.finish` / `auth.bootstrap.step.error` – instruments Clerk/OAuth setup (middleware creation, registration, unauthenticated fallback)

> Tip: set `LOG_LEVEL=debug` locally or in staging to see the corresponding `*.start` entries. Finish lines are written at `info` and error lines at `error`, so `LOG_LEVEL=WARN` or higher drops the finish lines; `*.start` lines need `debug`.

### Inspecting bootstrap performance

```bash
# Most recent bootstrap phases with duration
jq -c 'select(.Body == "bootstrap.phase.finish") | .Attributes | {appId, phase, duration, durationMs}' vercel-logs.txt | tail -8

# Total startup time per app instance
jq -c 'select(.Body == "bootstrap.complete") | .Attributes | {appId, duration, durationMs}' vercel-logs.txt | tail -5
```

### Inspecting authentication setup

```bash
# Clerk middleware lifecycle
jq -c 'select(.Body == "auth.bootstrap.step.finish" and .Attributes.step == "clerkMiddleware.create")' vercel-logs.txt | tail -5

# Detect auth setup failures
jq 'select(.Body == "auth.bootstrap.step.error")' vercel-logs.txt
```

These diagnostics help distinguish between Express wiring issues and authentication configuration problems (e.g., missing Clerk keys).

## Error Debugging

The HTTP server enriches all errors with correlation IDs, timing information, and request context for improved production debugging. Error logs include:

- **Correlation ID**: Unique identifier for tracing requests across the system
- **Timing**: Request duration when the error occurred
- **Request details**: HTTP method, path, and status code
- **Error context**: Original error message and stack trace

### Example enriched error log

```json
{
  "Timestamp": "2024-11-06T12:34:56.789Z",
  "ObservedTimestamp": "2024-11-06T12:34:56.789Z",
  "SeverityNumber": 17,
  "SeverityText": "ERROR",
  "Body": "Request error",
  "Attributes": {
    "correlationId": "req_1699123456789_a3f2c9",
    "duration": "2.34s",
    "durationMs": 2340.56,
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
  }
}
```

### Filtering errors by correlation ID

When a client reports an error, use the correlation ID (returned in the `X-Correlation-ID` response header) to find all logs for that request:

```bash
# Find all logs for a specific request
grep 'req_1699123456789_a3f2c9' logs/server.log

# Pretty-print with jq
grep 'req_1699123456789_a3f2c9' logs/server.log | jq .

# Find the error and surrounding context
grep -C 5 '"SeverityText":"ERROR".*req_1699123456789_a3f2c9' logs/server.log
```

### Example curl request with error response

```bash
curl -v https://your-server.com/mcp \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"invalid": "request"}'

# Response includes X-Correlation-ID header
< HTTP/1.1 500 Internal Server Error
< X-Correlation-ID: req_1699123456789_a3f2c9
< Content-Type: application/json
{ "error": "Internal Server Error" }
```

### Troubleshooting workflow for errors

1. **Client reports error** → Note the `X-Correlation-ID` from the response headers
2. **Search logs** → `grep '<correlation-id>' logs/server.log | jq .`
3. **Review request** → Check the "Request started" log for request details
4. **Find error** → Look for error log with same correlation ID
5. **Check timing** → Compare duration to identify timeout or slow operations
6. **Analyze stack trace** → Error log includes full stack trace for debugging

### Finding all errors

**All errors in logs:**

```bash
jq 'select(.SeverityText == "ERROR")' logs/server.log
```

**Errors with timing over 2 seconds (slow request timeouts):**

```bash
jq 'select(.SeverityText == "ERROR" and .Attributes.durationMs > 2000)' logs/server.log
```

**Group errors by path:**

```bash
jq 'select(.Body == "Request error")' logs/server.log | \
  jq -s 'group_by(.Attributes.path) | map({path: .[0].Attributes.path, count: length})'
```

## Production Logging

The HTTP server uses structured JSON logging with comprehensive instrumentation for production monitoring and debugging.

### Log Structure

All logs follow a consistent JSON structure. Correlation IDs, timing data and other context are under `Attributes`:

```json
{
  "Timestamp": "2024-11-06T12:34:56.789Z",
  "ObservedTimestamp": "2024-11-06T12:34:56.789Z",
  "SeverityNumber": 9,
  "SeverityText": "DEBUG|INFO|WARN|ERROR",
  "Body": "Human-readable message",
  "Attributes": { "correlationId": "req_1699123456789_a3f2c9" },
  "Resource": {
    "service.name": "streamable-http",
    "service.version": "1.0.0",
    "deployment.environment": "production"
  }
}
```

### Log Levels

The server uses the following log levels:

- **DEBUG**: Request start/complete, detailed operation traces (development only)
- **INFO**: Normal operations, successful requests, service lifecycle events
- **WARN**: Slow requests (>2s), recoverable errors, performance warnings
- **ERROR**: Failed requests, unhandled errors, service degradation

**Production recommendation**: Set `LOG_LEVEL=INFO` or `LOG_LEVEL=WARN` to reduce log volume.

### Log Volume Estimates

Typical production log volume (per request):

- **Minimal (INFO level)**: 1-2 log entries per request (lifecycle events only)
- **Standard (INFO level with timing)**: 2-3 log entries per request
- **Debug (DEBUG level)**: 5-10 log entries per request (includes all operations)

Expected daily volume for 1M requests/day at INFO level: ~2-3 GB uncompressed JSON logs.

### Log Retention Recommendations

**Vercel**:

- Vercel stores logs for 1 hour by default (hobby/pro plans)
- Consider using Log Drains to export logs to external storage (Datadog, LogDNA, S3)
- Recommended retention: 30 days for operational logs, 90+ days for compliance

**Log Drains Setup** (Vercel Dashboard):

1. Project Settings → Integrations → Add Integration
2. Search for log drain provider (Datadog, Logplex, etc.)
3. Configure with provider credentials
4. Logs are automatically streamed in real-time

### Filtering Techniques

**By Correlation ID** (find all logs for a specific request):

```bash
grep 'req_1699123456789_a3f2c9' logs.txt | jq .
```

**By Timing** (find slow requests):

```bash
jq 'select(.Attributes.durationMs > 2000)' logs.txt
```

**By Error** (find all errors):

```bash
jq 'select(.SeverityText == "ERROR")' logs.txt
```

**By Path** (analyze specific endpoints):

```bash
jq 'select(.Attributes.path == "/mcp")' logs.txt
```

**By Date Range** (using ISO timestamps):

```bash
jq 'select(.Timestamp >= "2024-11-06T00:00:00" and .Timestamp < "2024-11-07T00:00:00")' logs.txt
```

### Vercel Logging Configuration

The server automatically logs to stdout, which Vercel captures and makes available in the dashboard.

**Environment Variables:**

- `LOG_LEVEL`: Set log verbosity
  - Development/Staging: `DEBUG` or `INFO`
  - Production: `INFO` or `WARN` (recommended)

**Vercel Dashboard Configuration:**

In the Vercel UI, verify/configure:

1. **Environment Variables** → Confirm `LOG_LEVEL` is set appropriately for each environment
2. **Logs Tab** → Confirm log retention settings match your requirements
3. **Log Drains** → Configure if using external log aggregation (Datadog, LogDNA, etc.)
4. **Runtime Logs** → Verify structured JSON format appears correctly
5. **Search/Filter** → Test filtering logs by `correlationId` field

**Vercel Log Drains Documentation**: [https://vercel.com/docs/observability/log-drains](https://vercel.com/docs/observability/log-drains)

### Operational Debugging Workflows

#### Workflow 1: Investigating a Slow Request

**Scenario**: Client reports a request that took over 5 seconds to complete.

**Steps:**

1. **Get correlation ID** from the response headers: `X-Correlation-ID: req_1699123456789_a3f2c9`
2. **Search logs** for that correlation ID:

   ```bash
   grep 'req_1699123456789_a3f2c9' logs.txt | jq .
   ```

3. **Analyze timing**:
   - Check "Request started" log for request details
   - Check "Request completed" log for total duration
   - Look for `slowRequest: true` flag

4. **Identify bottleneck**:
   - Review operations between start and complete
   - Check for external API calls or database queries
   - Compare with average request duration

5. **Take action**:
   - If consistently slow: optimize the operation
   - If intermittent: check for timeouts or rate limiting
   - If specific to certain requests: analyze request patterns

#### Workflow 2: Investigating a Failed Request

**Scenario**: Client reports a 500 error when calling the API.

**Steps:**

1. **Get correlation ID** from client (the `X-Correlation-ID` response header)
2. **Find all logs** for that request:

   ```bash
   grep '<correlation-id>' logs.txt | jq .
   ```

3. **Review sequence**:
   - Find "Request started" log → See what was requested
   - Find error log → See what failed and why
   - Check timing → See if timeout was involved

4. **Extract error context**:

   ```json
   {
     "SeverityText": "ERROR",
     "Body": "Request error",
     "Attributes": {
       "correlationId": "req_1699123456789_a3f2c9",
       "message": "Database connection timeout",
       "stack": "...",
       "duration": "5.23s",
       "method": "POST",
       "path": "/mcp"
     }
   }
   ```

5. **Take action**:
   - Check error message and stack trace
   - Review request timing for timeouts
   - Verify external dependencies (database, APIs)
   - Look for similar errors in logs

#### Workflow 3: Investigating Intermittent Issues

**Scenario**: Users report occasional slow responses or timeouts, but not consistently.

**Steps:**

1. **Collect correlation IDs** from affected and unaffected requests
2. **Compare timing patterns**:

   ```bash
   # Fast requests
   grep 'req_1699123456789_a3f2c9' logs.txt | jq '.Attributes.durationMs // empty'

   # Slow requests
   grep 'req_1699123456790_b4e3d0' logs.txt | jq '.Attributes.durationMs // empty'
   ```

3. **Analyze patterns**:
   - Time of day (peak vs off-peak)
   - Request type or path
   - Geographic region (if available)
   - Request size or complexity

4. **Find commonalities**:

   ```bash
   # Find all slow requests
   jq 'select(.Attributes.slowRequest == true)' logs.txt | jq -s 'group_by(.Attributes.path) | map({path: .[0].Attributes.path, count: length})'
   ```

5. **Take action**:
   - If time-based: consider auto-scaling
   - If path-specific: optimize that endpoint
   - If random: check for external service issues

#### Workflow 4: Client-Reported Issues

**Scenario**: Support team receives a user complaint about an error or unexpected behavior.

**Steps:**

1. **Request correlation ID** from client:
   - Check response headers: `X-Correlation-ID`
   - The error response body carries no correlation ID

2. **Search logs** with correlation ID:

   ```bash
   grep 'req_1699123456789_a3f2c9' logs.txt | jq .
   ```

3. **Reconstruct request lifecycle**:

   ```json
   // Request started
   {"SeverityText":"DEBUG","Body":"Request started","Attributes":{"correlationId":"req_...","method":"POST","path":"/mcp"}}

   // Request completed (or error)
   {"SeverityText":"WARN","Body":"Request completed","Attributes":{"correlationId":"req_...","duration":"2.34s","slowRequest":true}}
   ```

4. **Identify root cause**:
   - Check for errors in the log sequence
   - Review timing for performance issues
   - Examine request parameters and context

5. **Provide resolution**:
   - Share specific error details with client
   - Document issue for engineering team
   - Apply fix or workaround

### Monitoring and Alerting

Consider setting up alerts for:

- **High error rate**: `SeverityText == "ERROR"` count exceeds threshold
- **Slow requests**: `Attributes.slowRequest == true` frequency increases
- **Request volume**: Total request count anomalies
- **Failed authentications**: 401 responses spike

Use log drain integrations to send logs to monitoring platforms that support alerting (Datadog, New Relic, CloudWatch, etc.).

## Production Diagnostics

The harness runs the server from source under multiple configuration scenarios, to diagnose startup issues and validate instrumentation before deploying to Vercel.

### Quick Start

`scripts/server-harness.ts` starts the server from source with configurable
environment files, on a local `http.createServer(...)`. It does not run the built
bundle, so it proves neither the built bundle nor a host's import of it:

```bash
# Step 1: Build (the harness runs from source, not from this bundle)
cd apps/oak-curriculum-mcp-streamable-http
pnpm build

# Step 2: Set up environment configuration (first time only)
cp config/harness-auth-disabled.env .env.harness.auth-disabled

# Step 3: Run the harness
ENV_FILE=.env.harness.auth-disabled pnpm prod:harness
```

The server starts on port 3001 (configurable via `PORT` in the env file) and emits structured JSON logs showing bootstrap timing, authentication setup, and runtime diagnostics.

### Configuration Scenarios

Three pre-configured scenarios are available to test different authentication and configuration states:

#### 1. Auth Disabled (Recommended for Initial Testing)

Tests the server without Clerk dependencies:

```bash
# Setup (first time)
cp config/harness-auth-disabled.env .env.harness.auth-disabled

# Run
ENV_FILE=.env.harness.auth-disabled pnpm prod:harness
```

**Use case**: Verify core server functionality, MCP handlers, and instrumentation without authentication complexity.

#### 2. Auth Enabled with Clerk Keys

Tests the full authentication flow with Clerk:

```bash
# Setup (first time)
cp config/harness-auth-enabled.env .env.harness.auth-enabled
# Edit .env.harness.auth-enabled and replace Clerk keys with real test keys

# Run
ENV_FILE=.env.harness.auth-enabled pnpm prod:harness
```

**Use case**: Validate OAuth flow, Clerk middleware initialization, and authenticated requests.

#### 3. Missing Clerk Configuration

Tests error handling when auth is enabled but Clerk keys are missing:

```bash
# Setup (first time)
cp config/harness-missing-clerk.env .env.harness.missing-clerk

# Run
ENV_FILE=.env.harness.missing-clerk pnpm prod:harness
```

**Use case**: Reproduce deployment hangs or initialization failures when Clerk is misconfigured.

**Expected behavior**: Server should fail fast with a clear error message or demonstrate the hang condition for diagnosis.

### Automated Request Testing

The request runner script sends a sequence of test requests and reports timing and success/failure:

```bash
# In a separate terminal (while harness is running)
pnpm prod:requests
```

**Request sequence:**

1. `GET /healthz` - Basic health check
2. `POST /mcp` - MCP initialize message (exercises full auth + MCP handler stack)

**Output example:**

```text
================================================================================
REQUEST SUMMARY
================================================================================
Name                    | Method | Status | Duration | Result
--------------------------------------------------------------------------------
Health Check            | GET    | 200    | 45ms     | OK
MCP Initialize          | POST   | 200    | 234ms    | OK
================================================================================
```

Exit code: 0 if all requests succeed, 1 if any fail.

### Manual Request Testing

You can also test requests manually using curl:

**Health check:**

```bash
curl -i http://localhost:3001/healthz
```

**MCP initialize (no auth):**

```bash
curl -i -X POST http://localhost:3001/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "initialize",
    "params": {
      "protocolVersion": "2024-11-05",
      "capabilities": {},
      "clientInfo": {
        "name": "test-client",
        "version": "1.0.0"
      }
    }
  }'
```

**MCP initialize (with auth):**

```bash
curl -i -X POST http://localhost:3001/mcp \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your-test-token>" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "initialize",
    "params": {
      "protocolVersion": "2024-11-05",
      "capabilities": {},
      "clientInfo": {
        "name": "test-client",
        "version": "1.0.0"
      }
    }
  }'
```

### Interpreting Harness Logs

The harness emits structured JSON logs: its own lines with `level` and `message`, and the server's lines
with `SeverityText` and `Body` (shortened below). Key log messages to look for:

**Server startup:**

```json
{"timestamp":"...","level":"INFO","message":"Server harness starting","harness":"source-di"}
{"timestamp":"...","level":"INFO","message":"Environment loaded successfully","fileLoaded":true}
{"timestamp":"...","level":"INFO","message":"Configuration snapshot","PORT":"3001","LOG_LEVEL":"debug"}
```

**Bootstrap phases (from Phase 1 instrumentation):**

```json
{"SeverityText":"DEBUG","Body":"bootstrap.phase.start","Attributes":{"phase":"setupBaseMiddleware"}}
{"SeverityText":"INFO","Body":"bootstrap.phase.finish","Attributes":{"phase":"setupBaseMiddleware","durationMs":12.34}}
```

**Authentication setup:**

```json
{"SeverityText":"DEBUG","Body":"auth.bootstrap.step.start","Attributes":{"step":"clerkMiddleware.create"}}
{"SeverityText":"INFO","Body":"auth.bootstrap.step.finish","Attributes":{"step":"clerkMiddleware.create","durationMs":45.67}}
```

**Server ready:**

```json
{"SeverityText":"INFO","Body":"Oak Curriculum MCP Server listening on port 3001"}
{"timestamp":"...","level":"INFO","message":"Harness ready for requests","healthCheck":"http://localhost:3001/healthz"}
```

### Troubleshooting Common Issues

#### Server Fails to Start

**Symptom**: Harness exits with error during startup.

**Check:**

1. **Workspace packages are built**: The harness imports their built output (run `pnpm build` from the repository root)
2. **Environment file loaded**: Look for "Environment loaded successfully" in logs
3. **Configuration issues**: Check "Configuration snapshot" log for missing/invalid values
4. **Port already in use**: Change `PORT=3001` to another port in env file

#### Server Hangs During Startup

**Symptom**: Harness starts but never reaches the "listening on port" message.

**Check:**

1. **Bootstrap phase logs**: Find which phase is last logged before hang
2. **Auth setup logs**: Look for `auth.bootstrap.step.start` without matching `finish`
3. **Clerk middleware**: If using auth-enabled scenario, verify Clerk keys are valid
4. **Missing config**: If using missing-clerk scenario, this may be the expected behavior

**Diagnosis workflow:**

```bash
# Run harness with debug logging
ENV_FILE=.env.harness.missing-clerk pnpm prod:harness 2>&1 | tee harness-debug.log

# In another terminal, monitor bootstrap phases
tail -f harness-debug.log | grep bootstrap.phase
```

#### Requests Timeout or Fail

**Symptom**: `pnpm prod:requests` reports failures or timeouts.

**Check:**

1. **Server is ready**: Wait for "Harness ready for requests" log before running requests
2. **Port mismatch**: Ensure request runner uses same port as harness (default 3001)
3. **Auth requirements**: MCP requests may require Bearer token in auth-enabled scenario
4. **Request timeout**: Increase `TIMEOUT_MS` env var for request runner if needed

**Manual test:**

```bash
# Test health check first
curl -v http://localhost:3001/healthz

# If health check works but MCP fails, check auth requirements
curl -v -X POST http://localhost:3001/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}'
```

#### Auth Middleware Errors

**Symptom**: Logs show `auth.bootstrap.step.error` or auth-related failures.

**Common causes:**

1. **Invalid Clerk keys**: Verify keys start with `pk_test_` and `sk_test_` in env file
2. **Missing Clerk keys**: If auth is enabled, both keys must be present
3. **Network issues**: Clerk middleware may attempt to fetch public keys on init
4. **Environment mismatch**: Test keys only work in development; use production keys in production

**Resolution:**

- For testing without Clerk: Use `harness-auth-disabled.env` scenario
- For testing with Clerk: Use valid test keys from Clerk dashboard
- For reproducing hang: Use `harness-missing-clerk.env` to test error handling

### Comparing with Vercel Behavior

The harness does not mirror Vercel's invocation:

| Aspect           | Vercel Serverless                      | Local Harness                            |
| ---------------- | -------------------------------------- | ---------------------------------------- |
| Entry point      | `dist/server.js` default export        | `scripts/server-harness.ts`, from source |
| Node version     | Latest match of `engines.node` (26.x)  | Uses local Node version                  |
| Environment      | Vercel env vars                        | Local `.env.harness.*` files             |
| Logging          | stdout captured by Vercel              | stdout to terminal                       |
| Request handling | Per-request handler import + execution | Long-running local server                |

**Key differences:**

- **Cold starts**: Vercel may create new instances per request; harness reuses same instance
- **Network**: Harness runs on localhost; Vercel uses public endpoints
- **Secrets**: Harness uses local env files; Vercel uses encrypted environment variables

### Advanced Usage

**Custom port:**

```bash
# Modify PORT in env file, then run
PORT=4000 ENV_FILE=.env.harness.auth-disabled pnpm prod:harness
```

**Custom environment file:**

```bash
# Create your own .env.harness.custom file, then run
ENV_FILE=.env.harness.custom pnpm prod:harness
```

**Background execution:**

```bash
# Run harness in background
ENV_FILE=.env.harness.auth-disabled pnpm prod:harness &
HARNESS_PID=$!

# Run requests
pnpm prod:requests

# Stop harness
kill $HARNESS_PID
```

**Capture logs to file:**

```bash
ENV_FILE=.env.harness.auth-disabled pnpm prod:harness 2>&1 | tee harness-$(date +%Y%m%d-%H%M%S).log
```

**One-liner (build + run):**

```bash
ENV_FILE=.env.harness.auth-disabled pnpm prod:diagnostics
```

### Related Documentation

- Phase 1 instrumentation details: See "Runtime Bootstrap Diagnostics" section above
- Production debugging workflows: See [production-debugging-runbook.md](../../../docs/operations/production-debugging-runbook.md)
- Vercel deployment guide: See [Vercel deployment](../README.md#vercel-deployment)

## Historical Context: OAuth Metadata Workarounds

### Problem Discovery (2025-01)

During deployment to Vercel, we encountered intermittent 401 responses on public OAuth metadata endpoints (`/.well-known/oauth-protected-resource`, `/.well-known/oauth-authorization-server`) that should always be publicly accessible per RFC 9728. These 401s were being cached by Vercel's CDN, blocking proper OAuth discovery and preventing clients from authenticating.

### Root Cause

The issue had two components:

1. **Middleware Registration Order**: OAuth metadata endpoints were registered AFTER `clerkMiddleware()` in the middleware chain. This caused Clerk's authentication middleware to intercept requests to these public endpoints, resulting in 401 responses in development environments where Clerk expected authentication.

2. **Vercel CDN Caching**: Vercel was caching the 401 error responses, and cached error responses don't appear in Vercel's downloadable logs. This made diagnosis extremely difficult as we could see 401s in the UI but not in log files.

### Attempted Workarounds (Removed 2025-01-15)

We implemented several workarounds that masked the root cause:

1. **Duplicate `/mcp` Route** (`clerk-workaround.ts`): We served OAuth metadata at both paths (`/.well-known/oauth-protected-resource` and `/.well-known/oauth-protected-resource/mcp`). We initially believed the `/mcp` suffix was a bug in `@clerk/mcp-tools@0.3.1`, but RFC 9728 Section 3.1 specifies the path-qualified URL IS correct. Both paths are now served intentionally.

2. **WWW-Authenticate Header Interception**: We intercepted 401 responses to modify `WWW-Authenticate` headers, removing the `/mcp` suffix. This was incorrect -- the path-qualified URL is required by RFC 9728.

3. **Comprehensive Integration Tests**: We wrote tests specifically to verify these workarounds were functioning, including `clerk-bug-reproduction.integration.test.ts` and `clerk-workaround-effectiveness.integration.test.ts`.

These workarounds were hiding the real issue: the metadata endpoints were being protected by authentication middleware when they should have been publicly accessible.

### Solution (Implemented 2025-01-15)

We removed all workarounds and fixed the root cause:

1. **Middleware Re-ordering**: Moved OAuth metadata endpoint registration to Phase 2.5 (BEFORE `clerkMiddleware` in Phase 3). This ensures these endpoints are never subject to authentication checks, making them truly public per RFC 9728.

2. **Error Response No-Cache Headers**: Added Phase 2.6 middleware that intercepts error responses (status codes >= 400) and adds strict no-cache headers. This prevents Vercel from caching error responses and enables proper logging and diagnosis.

3. **Removed Workaround Code**:
   - Deleted `clerk-workaround.ts` and its middleware
   - Removed duplicate `/mcp` route from `auth-routes.ts`
   - Deleted workaround-specific tests
   - Cleaned up related documentation references

### Key Lessons

1. **Caching Breaks Diagnosis**: CDN caching of error responses made the problem nearly impossible to diagnose. The fix (no-cache headers on all errors) prevents this class of issue.

2. **Workarounds Hide Root Causes**: By serving metadata at both correct and incorrect paths, we masked the real issue (middleware order) and prevented proper OAuth client behavior.

3. **Middleware Order Matters**: Express middleware order is critical for public endpoints. Public OAuth discovery endpoints MUST be registered before any authentication middleware to ensure they remain publicly accessible.

4. **Test What You Ship**: Our comprehensive workaround tests were testing the wrong behavior. After removing workarounds, we added a skip annotation to one test that relied on the Clerk bug to explain why it no longer works.

### Bringing Auth Code In-House (Implemented 2025-01-15)

After removing the workarounds, we brought the essential authentication code in-house for full control over PRM URL generation and auth middleware behaviour.

Note: `@clerk/mcp-tools@0.3.1` generates path-qualified PRM URLs (e.g., `/.well-known/oauth-protected-resource/mcp`). This is correct per RFC 9728 Section 3.1, not a bug. Our initial "fix" that stripped the path suffix was incorrect.

**Implementation** (`src/auth/mcp-auth/`):

1. **`types.ts`**: Type definitions including Express `Request` augmentation via declaration merging
2. **`get-prm-url.ts`**: Path-qualified PRM URL generation per RFC 9728 Section 3.1
3. **`verifyClerkToken`** (from `@clerk/mcp-tools/server`): Pure function to convert Clerk's `MachineAuthObject` to MCP SDK's `AuthInfo` structure (adopted per ADR-142)
4. **`mcp-auth.ts`**: Generic MCP authentication middleware using `getPRMUrl`
5. **`mcp-auth-clerk.ts`**: Clerk-specific integration wrapping the generic middleware
6. **`index.ts`**: Clean public API boundary exporting only `mcpAuthClerk`

**Development Process**:

- Followed strict TDD (Test-Driven Development) with red-green-refactor cycles
- Implemented as pure functions with comprehensive unit tests (13 test cases)
- Used type-guards and library types instead of type assertions
- Maintained type information flow without broadening types
- All type manipulation contained to `types.ts` for easy iteration

**Result**:

- All tests pass (162 passed, 2 skipped)
- Zero type assertions or workarounds
- Complete control over authentication behavior
- No dependency on external bug fixes

### References

- RFC 9728: OAuth 2.0 Protected Resource Metadata - <https://datatracker.ietf.org/doc/html/rfc9728>
- RFC 8414: OAuth 2.0 Authorization Server Metadata - <https://www.rfc-editor.org/rfc/rfc8414.html>
