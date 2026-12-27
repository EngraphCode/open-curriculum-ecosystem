# Middleware Chain Documentation

## Overview

This document describes the complete middleware chain for the Oak Curriculum MCP Streamable HTTP server. Understanding the middleware execution order is critical for debugging authentication issues, request handling, and overall system behavior.

The middleware chain follows Express conventions where:

- **Registration order** determines the execution order
- Earlier middleware runs before later middleware
- Each middleware can modify the request/response or terminate the chain
- Path-specific middleware only runs for matching routes

## Critical Ordering Requirement

**IMPORTANT**: `clerkMiddleware()` MUST be registered globally BEFORE the `/mcp` middleware and routes. This ensures Clerk's authentication context is available to `mcpAuthClerk`. The public routes that need no authentication context are registered before it.

```text
✅ CORRECT:   app.use(clerkMiddleware()) → app.use('/mcp', ...) → app.post('/mcp', mcpAuthClerk, ...)
❌ INCORRECT: app.use('/mcp', clerkMiddleware()) → app.post('/mcp', mcpAuthClerk, ...)
```

## Middleware Execution Order

For any incoming HTTP request, middleware executes in this order, until one of the steps sends the response:

```text
1. JSON Body Parser (express.json())
2. Correlation Middleware (assigns the ID; logs request start and completion at debug)
3. Request Logger (if LOG_LEVEL=debug)
4. CORS (with WWW-Authenticate exposed in headers; answers OPTIONS with 204)
5. Security Headers (CSP, X-Content-Type-Options and others)
6. Public routes, each of which answers its own path:
   - GET /.well-known/openai-apps-challenge (every auth mode — MCP-700)
   - GET /robots.txt (every auth mode — MCP-703)
   - OAuth metadata, /.well-known/oauth-* (auth enabled only)
   - OAuth proxy, /oauth/* (auth enabled only)
7. No-Cache Headers on Error Responses
8. Canonical Forwarded Headers (auth enabled and CANONICAL_HOST set)
9. clerkMiddleware (auth enabled only; global, but skips public paths, public
   resource reads, and browser page requests to / and /mcp)
10. GET /assets/download/:lesson/:type (checks its own signature)
11. Health Check Handler, GET /healthz and GET /mcp/healthz
12. App Version and Link response headers
13. Static files (/public, served at / and at /mcp)
14. [For /mcp and paths beneath it:]
    Accept Header Validation (must include text/event-stream; also
    application/json unless the method is GET)
   ↓
   [For POST /mcp:]
   15a. mcpAuthClerk (OAuth token validation; public resource reads skip it)
        OR no auth step (if DANGEROUSLY_DISABLE_AUTH)
   15b. MCP Request Handler (createMcpHandler)
   ↓
   [For GET /mcp:]
   15a. 405 stream refusal (identity-independent, no auth leg; MCP-545 —
        the standalone SSE stream is not offered)
   ↓
   [For any path with no route, GET / among them:]
   16. Not-found refusal (404 JSON)
```

If a step raises an error, the error handlers run. They are registered last:

1. Sentry's handler, which reports a 5xx (when Sentry is on).
2. The enriched error logger, which logs the error, sends it to Sentry whatever
   its status, a 4xx included (when Sentry is on), and sets `X-Correlation-ID`.
3. The last error handler (`app/last-error-handler.ts`), which answers with the
   error's own status where it is from 400 to 599, else 500, and
   `{"error":"<the status's standard phrase>"}`.
   It passes nothing on, so the logger is the one place that writes an error.
   If the response had already begun, it cuts the connection.

A JSON body that cannot be parsed is reported by its type and status alone:
the parser (`app/json-body-parser.ts`) passes on an error that holds no text of
the body.

### Host header validation

No middleware validates the Host header of every request; only when auth is enabled and `CANONICAL_HOST` is not set do the OAuth metadata endpoints, and `POST /mcp` except for public resource reads, answer 403 to a missing, malformed or unlisted Host. The DNS rebinding guard, `dnsRebindingProtection` in `src/security.ts`, is mounted
on no route.

The Host header is checked only where the server derives its own address from
the request: in the OAuth metadata handlers and in `mcpAuthClerk`
(`deriveSelfOrigin` in `src/host-validation-error.ts`). There, a missing,
malformed or unlisted Host is answered with 403. When `CANONICAL_HOST` is set,
the server uses that address and does not consult the Host header. With auth
disabled neither is registered, and a public resource read skips `mcpAuthClerk`,
so no Host check is made.

## Request Flow Diagrams

### Complete Request Lifecycle (Mermaid)

```mermaid
sequenceDiagram
    participant Client
    participant Express
    participant BaseMiddleware
    participant Security
    participant ClerkAuth
    participant PathMiddleware
    participant Handler

    Client->>Express: HTTP Request
    Express->>BaseMiddleware: Route to middleware chain
    BaseMiddleware->>BaseMiddleware: Parse JSON body
    BaseMiddleware->>BaseMiddleware: Assign correlation ID
    BaseMiddleware->>BaseMiddleware: Log request (if debug)

    BaseMiddleware->>Security: Pass to security layer
    Security->>Security: Apply CORS headers
    Security->>Security: Apply security headers

    alt Path is one of the public routes (step 6 above)
        Security->>Handler: Pass to public route handler
        Handler->>Handler: Return its response, with no Clerk step
    else Any other path
        Security->>ClerkAuth: Pass to auth context (auth enabled)
        ClerkAuth->>ClerkAuth: Set auth state in req.auth (public paths skip this)

        alt Path is /healthz or /mcp/healthz
            ClerkAuth->>Handler: Pass to health handler
            Handler->>Handler: Return health status
        else Path is /mcp
            ClerkAuth->>PathMiddleware: Pass to /mcp middleware
            PathMiddleware->>PathMiddleware: Validate Accept header

            alt Method is GET
                PathMiddleware->>Handler: 405 stream refusal (MCP-545, no auth leg)
            else POST, auth enabled
                PathMiddleware->>Handler: Validate OAuth token (mcpAuthClerk)
                Handler->>Handler: Process MCP request
            else POST, auth disabled
                PathMiddleware->>Handler: Process MCP request (no auth)
            end
        else Path has no route (/ among them)
            ClerkAuth->>Handler: Pass to not-found refusal
            Handler->>Handler: Return 404 JSON
        end
    end

    Handler->>Express: Response
    Express->>BaseMiddleware: Log response
    BaseMiddleware->>Client: HTTP Response
```

### Per-Route Middleware Stacks

The stacks below list the steps that act on the request. A step that only passes
it on, such as a route for another path or a static file lookup that finds
nothing, is left out.

#### POST /mcp (with auth enabled)

```text
Client Request
    ↓
[1] JSON Body Parser
[2] Correlation Middleware
[3] Request Logger (debug)
[4] CORS
[5] Security Headers
[6] No-Cache Headers on Error Responses
[7] Canonical Forwarded Headers (if CANONICAL_HOST is set)
[8] clerkMiddleware (global; public resource reads skip it)
[9] App Version and Link response headers
    ↓ [path match: /mcp]
[10] Accept Header Validation
    ↓
[11] mcpAuthClerk (OAuth validation; public resource reads skip it)
[12] MCP Request Handler (createMcpHandler)
    ↓
Response
```

#### POST /mcp (with DANGEROUSLY_DISABLE_AUTH=true)

```text
Client Request
    ↓
[1] JSON Body Parser
[2] Correlation Middleware
[3] Request Logger (debug)
[4] CORS
[5] Security Headers
[6] No-Cache Headers on Error Responses
[7] App Version and Link response headers
    ↓ [path match: /mcp]
[8] Accept Header Validation
    ↓
[9] MCP Request Handler (createMcpHandler, no auth)
    ↓
Response
```

#### GET /healthz (and its routed twin GET /mcp/healthz)

Both paths are one handler (`app/health-endpoints.ts`). The routed twin exists
because the canonical host reaches this app through a Cloudflare origin rule
scoped to `/mcp` and `/mcp/*` without stripping the prefix: a root-level
`/healthz` probe on `www` never arrives here, so the only health path an
external monitor can reach on the canonical surface is `/mcp/healthz`
(MCP-580). Both skip `clerkMiddleware` (`clerk-skip-surfaces.ts`) and neither
checks the Host header — a liveness probe must not depend on the auth vendor or
on a Host allowlist.

Registration order is load-bearing for the routed twin: the health routes are
registered in phase 4, ahead of the phase-6 `/mcp` accept-header gate, which
matches the whole `/mcp` subtree. Registered after it, `/mcp/healthz` would be
answered `406` for want of `Accept: text/event-stream` — which is what
production returned before this route existed.

```text
Client Request
    ↓
[1] JSON Body Parser
[2] Correlation Middleware
[3] Request Logger (debug)
[4] CORS
[5] Security Headers
[6] No-Cache Headers on Error Responses
[7] Canonical Forwarded Headers (auth enabled and CANONICAL_HOST set)
    ↓ (clerkMiddleware skipped)
[8] Health Check Handler
    ↓
Response (200 OK + JSON)
```

#### GET /.well-known/oauth-protected-resource

Registered only when auth is enabled.

```text
Client Request
    ↓
[1] JSON Body Parser
[2] Correlation Middleware
[3] Request Logger (debug)
[4] CORS
[5] Security Headers
    ↓
[6] Custom OAuth metadata handler
    ↓
Response (200 OK + OAuth metadata JSON)
```

**Note**: OAuth metadata endpoints are publicly accessible. They answer before `clerkMiddleware`, and no `mcpAuthClerk` step guards them. Unless `CANONICAL_HOST` is set, they answer 403 to a Host that is not in the allow-list (see [Host header validation](#host-header-validation)).

#### GET /

`/` has no route. A request for it reaches the end of the chain, where the
not-found refusal (`app/not-found.ts`) answers `404` with `{"error":"Not found"}`.

## Middleware Responsibilities

| Middleware                    | Layer    | Purpose                                                      | Terminates?              | Modifies            |
| ----------------------------- | -------- | ------------------------------------------------------------ | ------------------------ | ------------------- |
| JSON Body Parser              | Base     | Parses JSON request bodies                                   | No                       | req.body            |
| Correlation Middleware        | Base     | Assigns unique request ID; logs start and completion (debug) | No                       | res.locals, headers |
| Request Logger                | Base     | Logs request details (debug)                                 | No                       | -                   |
| CORS                          | Security | Sets CORS headers, handles preflight                         | Yes (preflight)          | headers             |
| Security Headers              | Security | Sets CSP and related headers                                 | No                       | headers             |
| Custom OAuth metadata handler | OAuth    | Returns OAuth metadata with /mcp URI                         | Yes                      | -                   |
| AS metadata handler (local)   | OAuth    | Returns OAuth server metadata                                | Yes                      | -                   |
| No-Cache Headers on Errors    | Base     | Stops caches from storing error responses                    | No                       | headers             |
| Canonical Forwarded Headers   | Auth     | States the canonical address to Clerk                        | No                       | req.headers         |
| clerkMiddleware               | Auth     | Provides auth context                                        | Yes (handshake redirect) | req.auth            |
| Health Check Handler          | Health   | Returns health status                                        | Yes                      | -                   |
| Accept Header Validation      | MCP      | Ensures correct Accept header                                | Yes (if invalid)         | -                   |
| mcpAuthClerk                  | Auth     | Validates OAuth tokens                                       | Yes (if invalid)         | req.auth            |
| MCP Request Handler           | MCP      | Handles MCP requests                                         | Yes                      | -                   |
| Not-found refusal             | Routing  | Answers unmatched paths with 404                             | Yes                      | -                   |
| Error handlers                | Base     | Report and log errors with context, then answer              | Yes                      | headers             |

**Terminates?** = Whether the middleware sends a response and ends the request lifecycle

## Authentication Flow (Detailed)

```mermaid
flowchart TD
    Start[Incoming Request] --> Parse[JSON Body Parser]
    Parse --> CorrelationID[Assign Correlation ID]
    CorrelationID --> ReqLog{LOG_LEVEL=debug?}
    ReqLog -->|Yes| LogReq[Log Request Details]
    ReqLog -->|No| CORS
    LogReq --> CORS[Apply CORS Headers]

    CORS --> Preflight{OPTIONS request?}
    Preflight -->|Yes| Return204[Return 204 No Content]
    Preflight -->|No| SecHeaders[Apply Security Headers]

    SecHeaders --> PublicRoute{OAuth metadata path?}
    PublicRoute -->|Yes| OAuthMeta[OAuth Metadata Handler]
    PublicRoute -->|No| SkipClerk{Skips Clerk?}

    SkipClerk -->|Yes| RouteCheck
    SkipClerk -->|No| ClerkMw[clerkMiddleware sets req.auth]
    ClerkMw --> RouteCheck{Path?}

    RouteCheck -->|/healthz or /mcp/healthz| HealthHandler[Health Check Handler]
    RouteCheck -->|/mcp| MCPPath[Accept Header Check]
    RouteCheck -->|/ or other path with no route| NotFound[Return 404 Not Found]

    MCPPath --> ValidAccept{Valid Accept?}
    ValidAccept -->|No| Return406[Return 406]
    ValidAccept -->|Yes| MethodCheck{Method?}

    MethodCheck -->|GET| Return405[Return 405 + Allow: POST]
    MethodCheck -->|POST| AuthMode{Auth required?}

    AuthMode -->|Yes| McpAuth[mcpAuthClerk]
    AuthMode -->|No: auth disabled or public resource read| McpHandler[MCP Request Handler]

    McpAuth --> ValidOAuth{Valid OAuth token?}
    ValidOAuth -->|No| Return401[Return 401 + WWW-Authenticate]
    ValidOAuth -->|Yes| McpHandler

    McpHandler --> Success[Return Response]
    HealthHandler --> Success
    OAuthMeta --> Success

    Success --> LogComplete[Log Request Completed]
    Return204 --> LogComplete
    Return401 --> LogComplete
    Return405 --> LogComplete
    Return406 --> LogComplete
    NotFound --> LogComplete

    LogComplete --> End[Response Sent]
```

The diagram leaves out the 403 answers described in
[Host header validation](#host-header-validation).

## Registration Order vs Execution Order

### Registration Order (in `src/application.ts`)

1. **Phase 1**: Base Middleware (`setupBaseMiddleware`)
   - JSON body parser
   - Correlation middleware
   - Request logger (if debug)

2. **Phase 2**: Security (`setupSecurityMiddleware`)
   - CORS middleware
   - Security headers

   **Phase 2.5**: Public pre-auth routes (`setupOAuthAndCaching`), registered
   BEFORE `clerkMiddleware` so they answer without any auth context
   - OpenAI domain-verification challenge (`/.well-known/openai-apps-challenge`),
     in every auth mode (MCP-700)
   - `robots.txt` (`/robots.txt`), in every auth mode — a crawler arrives with
     no credentials, so a file reachable only through the auth vendor is an
     unfetchable one (MCP-703)
   - OAuth metadata endpoints and the `/oauth/*` proxy, when auth is enabled

   **Phase 2.6**: No-cache headers on error responses (`setupOAuthAndCaching`)

3. **Phase 3**: Global Auth Context (`setupGlobalAuthContext`), when auth is enabled
   - Canonical forwarded headers, when `CANONICAL_HOST` is set
   - `clerkMiddleware` (registered globally; public paths, public resource
     reads, and browser page requests to `/` and `/mcp` skip it)

4. **Phase 4**: Core Endpoints (`initializeCoreEndpoints`)
   - Asset download route (`/assets/download/:lesson/:type`)
   - MCP server factory
   - Health check handlers (`/healthz` and `/mcp/healthz`)

5. **Phase 5**: Response Headers and Static Assets
   - App version and `Link` response headers
   - Static file serving (`/public`, at `/` and at `/mcp`)

6. **Phase 6**: Path-Specific /mcp Middleware
   - Accept header validation

7. **Phase 7**: MCP Routes (`setupAuthRoutes`)
   - Protected MCP route (`POST /mcp` with `mcpAuthClerk`) and the
     identity-independent `GET /mcp` 405 stream refusal (MCP-545)

8. **Phase 8**: Finalisation (`finalizeApp`)
   - Diagnostic route, when `TEST_ERROR_SECRET` is set
   - Not-found refusal
   - Error handlers (Sentry, then the error logger, then the last handler, which answers)

### Execution Order (at runtime)

Execution follows registration order, but path-specific middleware only runs for matching paths:

```text
Every request, until a step answers it:
  → Base and security middleware (phases 1-2)
  → Public routes (phase 2.5)
  → clerkMiddleware, unless skipped (phase 3)

Answered in phase 2.5, before clerkMiddleware:

  /.well-known/openai-apps-challenge → Domain-verification challenge handler (every auth mode)
  /robots.txt → Crawler-directive handler (every auth mode)
  /.well-known/oauth-* → OAuth metadata handler (auth enabled)
  /oauth/* → OAuth proxy (auth enabled)

Answered after phase 3:

  /assets/download/* → Asset download handler (clerkMiddleware skipped)
  /healthz, /mcp/healthz → Health handler (clerkMiddleware skipped)
  Files under /public → Static file handler
  POST /mcp → Accept header check → mcpAuthClerk → MCP handler
  GET /mcp → Accept header check → 405 stream refusal (MCP-545)
  / → No route (404)
```

## Troubleshooting Common Issues

### Issue: 401 Unauthorized on /mcp

**Symptoms**: POST to `/mcp` returns 401 with `WWW-Authenticate` header.
(A protocol GET never draws 401 — it receives the identity-independent
405 stream refusal, MCP-545.)

**Possible Causes**:

1. **No Bearer token sent** - Client must include `Authorization: Bearer <token>` header
2. **Invalid/expired token** - Token validation failed in `mcpAuthClerk`
3. **Auth context not available** - `clerkMiddleware` not registered early enough
4. **Clerk keys misconfigured** - Check `CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`

**Debugging**:

```bash
# Check logs for clerkMiddleware and mcpAuthClerk execution
grep "clerkMiddleware" logs
grep "mcpAuthClerk" logs

# Verify auth context is set
# Look for "setupGlobalAuthContext" in bootstrap logs

# Test with auth disabled (dev only)
DANGEROUSLY_DISABLE_AUTH=true pnpm dev
```

### Issue: "Accept header must include text/event-stream"

**Symptoms**: 406 Not Acceptable on `/mcp`

**Cause**: Missing required `Accept` header

**Fix**: Client must send:

```http
Accept: application/json, text/event-stream
```

### Issue: CORS errors in browser

**Symptoms**: Browser blocks request with CORS policy error

**Possible Causes**:

1. **Preflight not handled** — CORS middleware should handle OPTIONS automatically
2. **WWW-Authenticate not exposed** — Must be in `Access-Control-Expose-Headers`

CORS is unconditionally permissive (all origins allowed). If you see CORS errors, the issue is likely a middleware ordering problem, not a configuration problem. Security is enforced by OAuth authentication, not by origin restrictions.

### Issue: 403 that names the Host header

**Symptoms**: 403 Forbidden from an OAuth metadata endpoint, or from `POST /mcp`
with auth enabled. The log says that the Host header was missing, malformed or
not in the allowed hosts list.

**Cause**: `CANONICAL_HOST` is not set, so the server derives its own address
from the Host header, and that host is not in the allow-list. This check is
separate from the DNS rebinding guard, which is mounted on no route (see
[Host header validation](#host-header-validation)).

**Fix**: name the host in `ALLOWED_HOSTS`, or set `CANONICAL_HOST` to the address
the server is served at. `localhost`, `127.0.0.1`, `::1` and the Vercel
deployment hostnames are always allowed. `pnpm dev` sets `ALLOWED_HOSTS` itself,
to the local names only.

### Issue: clerkMiddleware runs but auth context is null

**Symptoms**: Request reaches handler but `req.auth` is null/empty

**Possible Causes**:

1. **No token provided** - Expected for anonymous requests
2. **Token in wrong format** - Must be `Authorization: Bearer <token>`
3. **Clerk keys invalid** - Check environment variables

**Debugging**:

```bash
# Enable debug logging
LOG_LEVEL=debug pnpm dev

# Check for "clerkMiddleware" logs with auth state
grep "req.auth" logs

# Verify Clerk keys are set
echo $CLERK_PUBLISHABLE_KEY
echo $CLERK_SECRET_KEY
```

## References

- [Clerk Express Integration](https://clerk.com/docs/references/express/overview)
- [MCP Specification](https://spec.modelcontextprotocol.io/)
- [Express Middleware Guide](https://expressjs.com/en/guide/using-middleware.html)
- [OAuth 2.0 RFC](https://datatracker.ietf.org/doc/html/rfc6750)

## Related Documentation

- [deployment-architecture.md](./deployment-architecture.md) - High-level architecture overview
- `clerk-oauth-trace-instructions.md` - Former tracing guidance for OAuth flows
- `archive/headless-oauth-automation.md` - Automated OAuth testing (archived)
- [vercel-environment-config.md](./vercel-environment-config.md) - Vercel deployment configuration

## Last Updated

**Date**: 2026-12-25
**Version**: 1.2.0
**Verified Against**: `src/application.ts`, `src/auth-routes.ts`, `src/global-auth-context.ts`, `src/app/bootstrap-helpers.ts`, `src/app/bootstrap-security.ts`, `src/app/oauth-and-caching-setup.ts`, `src/app/core-endpoints.ts`, `src/app/bootstrap-finalize.ts`
