import { describe, expect, it } from 'vitest';
import {
  REDACTED_VALUE,
  redactHeaderRecord,
  redactHeaderValue,
  redactTelemetryObject,
  redactTelemetryValue,
} from './redaction.js';

describe('redactTelemetryValue', () => {
  it('redacts nested secrets by key name', () => {
    const value = redactTelemetryObject({
      headers: {
        authorization: 'Bearer abc123',
      },
      payload: {
        nested: {
          refresh_token: 'refresh-secret',
        },
      },
    });

    expect(value).toStrictEqual({
      headers: {
        authorization: REDACTED_VALUE,
      },
      payload: {
        nested: {
          refresh_token: REDACTED_VALUE,
        },
      },
    });
  });

  it('redacts every cookie written as a span attribute, whatever the cookie is called', () => {
    const value = redactTelemetryObject({
      'http.request.header.cookie': 'theme=dark; sid=abc',
      'http.request.header.cookie.theme': 'dark',
      'http.response.header.set_cookie.sid': 'abc',
      'http.request.header.cookie_policy': 'strict',
    });

    expect(value).toEqual({
      'http.request.header.cookie': REDACTED_VALUE,
      'http.request.header.cookie.theme': REDACTED_VALUE,
      'http.response.header.set_cookie.sid': REDACTED_VALUE,
      // A different header that only shares the prefix's letters is kept.
      'http.request.header.cookie_policy': 'strict',
    });
  });

  it('redacts sensitive query-string parameters inside URLs', () => {
    expect(
      redactTelemetryValue(
        'https://example.test/callback?code=secret-code&state=opaque-state&safe=value',
      ),
    ).toBe('https://example.test/callback?code=%5BREDACTED%5D&state=%5BREDACTED%5D&safe=value');
  });

  it('redacts credentials embedded in URLs', () => {
    expect(redactTelemetryValue('https://user:secret@example.test/callback?safe=value')).toBe(
      'https://%5BREDACTED%5D:%5BREDACTED%5D@example.test/callback?safe=value',
    );
  });

  it('redacts CLI-style embedded secret arguments in strings', () => {
    expect(redactTelemetryValue('--api-key=super-secret --subject=maths')).toBe(
      '--api-key=[REDACTED] --subject=maths',
    );
  });

  it('redacts arrays recursively', () => {
    expect(
      redactTelemetryValue([
        {
          token: 'abc',
        },
        'Bearer xyz',
      ]),
    ).toStrictEqual([
      {
        token: REDACTED_VALUE,
      },
      'Bearer [REDACTED]',
    ]);
  });

  it('redacts OAuth code and code_verifier by key name', () => {
    const value = redactTelemetryObject({
      code: 'authorization-code-value',
      code_verifier: 'pkce-verifier-secret',
      grant_type: 'authorization_code',
    });

    expect(value).toStrictEqual({
      code: REDACTED_VALUE,
      code_verifier: REDACTED_VALUE,
      grant_type: 'authorization_code',
    });
  });

  it('redacts OAuth assertion credentials by key name', () => {
    const value = redactTelemetryObject({
      assertion: 'jwt-bearer-credential',
      client_assertion: 'signed-client-jwt',
      client_assertion_type: 'urn:ietf:params:oauth:client-assertion-type:jwt-bearer',
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
    });

    expect(value).toStrictEqual({
      assertion: REDACTED_VALUE,
      client_assertion: REDACTED_VALUE,
      client_assertion_type: 'urn:ietf:params:oauth:client-assertion-type:jwt-bearer',
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
    });
  });

  it('redacts OAuth state and nonce by key name', () => {
    const value = redactTelemetryObject({
      state: 'opaque-state',
      nonce: 'random-nonce',
      grant_type: 'authorization_code',
    });

    expect(value).toStrictEqual({
      state: REDACTED_VALUE,
      nonce: REDACTED_VALUE,
      grant_type: 'authorization_code',
    });
  });

  it('redacts sensitive fields inside OAuth form-encoded payload strings', () => {
    expect(
      redactTelemetryValue(
        'grant_type=authorization_code&code=secret-code&code_verifier=secret-verifier&client_id=oak-client&state=opaque-state&nonce=random-nonce',
      ),
    ).toBe(
      'grant_type=authorization_code&code=%5BREDACTED%5D&code_verifier=%5BREDACTED%5D&client_id=oak-client&state=%5BREDACTED%5D&nonce=%5BREDACTED%5D',
    );
  });

  it('redacts token-bearing OAuth form-encoded payload strings', () => {
    expect(
      redactTelemetryValue(
        'access_token=secret-access&refresh_token=secret-refresh&id_token=secret-id&client_assertion=signed-client-jwt&assertion=jwt-bearer-credential&client_secret=top-secret',
      ),
    ).toBe(
      'access_token=%5BREDACTED%5D&refresh_token=%5BREDACTED%5D&id_token=%5BREDACTED%5D&client_assertion=%5BREDACTED%5D&assertion=%5BREDACTED%5D&client_secret=%5BREDACTED%5D',
    );
  });

  it('redacts nonce in URL query strings', () => {
    expect(
      redactTelemetryValue(
        'https://auth.example.test/authorize?nonce=random-nonce-value&response_type=code',
      ),
    ).toBe('https://auth.example.test/authorize?nonce=%5BREDACTED%5D&response_type=code');
  });

  it('redacts sensitive OAuth values inside form-encoded payload strings', () => {
    expect(
      redactTelemetryValue(
        'grant_type=authorization_code&code=secret-code&code_verifier=pkce-secret&client_id=oak-client&state=opaque-state&nonce=random-nonce&client_assertion=signed-client-jwt',
        'data',
      ),
    ).toBe(
      'grant_type=authorization_code&code=%5BREDACTED%5D&code_verifier=%5BREDACTED%5D&client_id=oak-client&state=%5BREDACTED%5D&nonce=%5BREDACTED%5D&client_assertion=%5BREDACTED%5D',
    );
  });
});

describe('e-mail addresses', () => {
  it.each([
    ['jane@example.org', '[redacted-email]'],
    ['Hello <jane.doe+x@mail.example.org>, bye.', 'Hello <[redacted-email]>, bye.'],
    ["mailto:o'brien@example.org.", 'mailto:[redacted-email].'],
    ['{"email":"jane@example.org","n":1}', '{"email":"[redacted-email]","n":1}'],
    [
      'https://example.test/a?email=jane@example.org&safe=1',
      'https://example.test/a?email=[redacted-email]&safe=1',
    ],
    [
      'https://example.test/a?email=jane%40example.org&code=x',
      'https://example.test/a?email=[redacted-email]&code=%5BREDACTED%5D',
    ],
    ['josé@exämple.org', '[redacted-email]'],
    ['a@example.org,b@example.org', '[redacted-email],[redacted-email]'],
    ['/healthz?e=jane@example.org%20john@example.org', '/healthz?e=[redacted-email]'],
    ['/a?to=jane@example.org%2Cjohn%40example.org&safe=1', '/a?to=[redacted-email]&safe=1'],
    ['q=jane@example.org+john@example.org+ann@example.org', 'q=[redacted-email]'],
    ['jane@example.org%0Ajohn@example.org', '[redacted-email]'],
    ['jane@example.org_john@example.org', '[redacted-email]'],
    ["jane@example.org'john@example.org", '[redacted-email]'],
    ['/a?next=%2Fa%3Fe%3Djane%2540example.org', '/a?next=[redacted-email]'],
    ['/a?next=%2Fa%3Fe%3Djane%252540example.org', '/a?next=[redacted-email]'],
  ])('replaces each whole address in %s', (text, expected) => {
    expect(redactTelemetryValue(text)).toBe(expected);
  });

  it.each([
    'at x (/app/node_modules/@oaknational/logger/dist/index.js:3:1)',
    'node_modules/.pnpm/@sentry+node@10.1.0_abc@1.2.3/node_modules/@sentry/node/x.js',
    'vitest@4.0.0-beta.next',
    'pnpm@10.1.0',
    'https://%5BREDACTED%5D:%5BREDACTED%5D@example.test/callback?safe=value',
    '[redacted-email]',
  ])('leaves %s as it is', (text) => {
    expect(redactTelemetryValue(text)).toBe(text);
  });

  it('replaces an address as a value, in a list and as the name of a field', () => {
    expect(
      redactTelemetryObject({
        contact: 'jane@example.org',
        copies: ['a@example.org', 'no address'],
        'b@example.org': { seen: true },
      }),
    ).toStrictEqual({
      contact: '[redacted-email]',
      copies: ['[redacted-email]', 'no address'],
      '[redacted-email]': { seen: true },
    });
  });
});

describe('redactHeaderValue', () => {
  it('fully redacts sensitive header values', () => {
    expect(redactHeaderValue('authorization', 'Bearer abc123')).toBe(REDACTED_VALUE);
    expect(redactHeaderValue('x-api-key', 'secret')).toBe(REDACTED_VALUE);
  });

  it('partially redacts IP-like forwarding headers', () => {
    expect(redactHeaderValue('x-forwarded-for', '203.0.113.195')).toBe('203.....195');
  });
});

describe('redactHeaderRecord', () => {
  it('preserves safe headers while redacting sensitive ones', () => {
    expect(
      redactHeaderRecord({
        accept: 'application/json',
        authorization: 'Bearer secret',
      }),
    ).toStrictEqual({
      accept: 'application/json',
      authorization: REDACTED_VALUE,
    });
  });
});
