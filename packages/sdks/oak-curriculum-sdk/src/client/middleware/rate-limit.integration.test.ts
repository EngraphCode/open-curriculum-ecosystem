/**
 * Integration tests for rate limiting middleware.
 *
 * Tests how the middleware works with the openapi-fetch pattern.
 * NO network IO, simple mock fetch injected as argument.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import createClient, { type Middleware } from 'openapi-fetch';
import { createRateLimitMiddleware } from './rate-limit';
import { createRateLimitConfig } from '../../config/rate-limit-config';

/**
 * Test client type - minimal interface for testing.
 * We don't need the full API schema here.
 */
interface TestPaths {
  '/test': {
    get: {
      responses: {
        200: {
          content: {
            'application/json': { message: string };
          };
        };
      };
    };
  };
}

type FetchFn = (input: Request | string | URL, init?: RequestInit) => Promise<Response>;

function createSuccessResponse(): Response {
  return new Response(JSON.stringify({ message: 'success' }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}

function getRequestInput(fetchMock: ReturnType<typeof vi.fn<FetchFn>>, callIndex = 0): Request {
  const [request] = fetchMock.mock.calls[callIndex] ?? [];
  if (!(request instanceof Request)) {
    throw new TypeError('Expected middleware to invoke fetch with a Request');
  }
  return request;
}

/**
 * A clock the test holds: sleeping records the request and moves the clock on.
 */
function createFakeTiming() {
  let current = 100_000;
  const sleeps: number[] = [];

  return {
    sleeps,
    now: (): number => current,
    sleep: (ms: number): Promise<void> => {
      sleeps.push(ms);
      current += ms;
      return Promise.resolve();
    },
    advance: (ms: number): void => {
      current += ms;
    },
  };
}

describe('rate-limit middleware integration', () => {
  let mockFetch: ReturnType<typeof vi.fn<FetchFn>>;
  let timing: ReturnType<typeof createFakeTiming>;

  beforeEach(() => {
    // Reset mock and clock before each test
    mockFetch = vi.fn<FetchFn>();
    timing = createFakeTiming();
  });

  it('should not delay first request', async () => {
    const config = createRateLimitConfig({ minRequestInterval: 100 });
    const middleware = createRateLimitMiddleware(config, timing);

    // Mock successful response
    mockFetch.mockResolvedValueOnce(createSuccessResponse());

    const client = createClient<TestPaths>({ baseUrl: 'https://test.local' });
    client.use(middleware);

    // First request should not be delayed
    const promise = client.GET('/test', { fetch: mockFetch });
    await promise;

    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(timing.sleeps).toEqual([]);
  });

  it('should enforce minimum interval between requests', async () => {
    const config = createRateLimitConfig({ minRequestInterval: 100 });
    const middleware = createRateLimitMiddleware(config, timing);

    // Mock successful responses - create new Response for each call
    mockFetch.mockImplementation(() => Promise.resolve(createSuccessResponse()));

    const client = createClient<TestPaths>({ baseUrl: 'https://test.local' });
    client.use(middleware);

    // Make first request
    const firstPromise = client.GET('/test', { fetch: mockFetch });
    await firstPromise;
    expect(mockFetch).toHaveBeenCalledTimes(1);

    // Make second request immediately - should be delayed
    const secondPromise = client.GET('/test', { fetch: mockFetch });

    await secondPromise;

    // Both requests should have been made
    expect(mockFetch).toHaveBeenCalledTimes(2);
    expect(timing.sleeps).toEqual([100]);
  });

  it('should enforce interval across multiple requests', async () => {
    const config = createRateLimitConfig({ minRequestInterval: 50 });
    const middleware = createRateLimitMiddleware(config, timing);

    mockFetch.mockImplementation(() => Promise.resolve(createSuccessResponse()));

    const client = createClient<TestPaths>({ baseUrl: 'https://test.local' });
    client.use(middleware);

    // Make 3 requests - each needs 50ms interval
    const promise1 = client.GET('/test', { fetch: mockFetch });
    await promise1;

    const promise2 = client.GET('/test', { fetch: mockFetch });
    await promise2;

    const promise3 = client.GET('/test', { fetch: mockFetch });
    await promise3;

    expect(mockFetch).toHaveBeenCalledTimes(3);
    expect(timing.sleeps).toEqual([50, 50]);
  });

  it('should not delay when rate limiting is disabled', async () => {
    const config = createRateLimitConfig({ enabled: false, minRequestInterval: 100 });
    const middleware = createRateLimitMiddleware(config, timing);

    mockFetch.mockImplementation(() => Promise.resolve(createSuccessResponse()));

    const client = createClient<TestPaths>({ baseUrl: 'https://test.local' });
    client.use(middleware);

    // Make 3 requests quickly - should not be delayed
    await Promise.all([
      client.GET('/test', { fetch: mockFetch }),
      client.GET('/test', { fetch: mockFetch }),
      client.GET('/test', { fetch: mockFetch }),
    ]);

    expect(mockFetch).toHaveBeenCalledTimes(3);
    expect(timing.sleeps).toEqual([]);
  });

  it('should not delay if enough time has naturally elapsed', async () => {
    const config = createRateLimitConfig({ minRequestInterval: 50 });
    const middleware = createRateLimitMiddleware(config, timing);

    mockFetch.mockImplementation(() => Promise.resolve(createSuccessResponse()));

    const client = createClient<TestPaths>({ baseUrl: 'https://test.local' });
    client.use(middleware);

    // Make first request
    const promise1 = client.GET('/test', { fetch: mockFetch });
    await promise1;

    // Advance time longer than minimum interval
    timing.advance(60);

    // Second request should not be delayed since enough time has passed
    const promise2 = client.GET('/test', { fetch: mockFetch });
    await promise2;

    expect(mockFetch).toHaveBeenCalledTimes(2);
    expect(timing.sleeps).toEqual([]);
  });

  it('should handle different minRequestInterval values', async () => {
    const config = createRateLimitConfig({ minRequestInterval: 200 });
    const middleware = createRateLimitMiddleware(config, timing);

    mockFetch.mockImplementation(() => Promise.resolve(createSuccessResponse()));

    const client = createClient<TestPaths>({ baseUrl: 'https://test.local' });
    client.use(middleware);

    // First request
    const promise1 = client.GET('/test', { fetch: mockFetch });
    await promise1;

    // Second request should wait 200ms
    const promise2 = client.GET('/test', { fetch: mockFetch });
    await promise2;

    expect(mockFetch).toHaveBeenCalledTimes(2);
    expect(timing.sleeps).toEqual([200]);
  });

  it('should work with other middleware', async () => {
    const config = createRateLimitConfig({ minRequestInterval: 100 });
    const rateLimitMiddleware = createRateLimitMiddleware(config, timing);

    // Create a simple auth-like middleware for testing
    const authMiddleware: Middleware = {
      onRequest({ request }) {
        request.headers.set('X-Test-Auth', 'test-token');
        return request;
      },
    };

    mockFetch.mockImplementation(() => Promise.resolve(createSuccessResponse()));

    const client = createClient<TestPaths>({ baseUrl: 'https://test.local' });
    client.use(authMiddleware);
    client.use(rateLimitMiddleware);

    // First request
    const promise1 = client.GET('/test', { fetch: mockFetch });
    await promise1;

    // Second request should wait 100ms
    const promise2 = client.GET('/test', { fetch: mockFetch });
    await promise2;

    // Auth header should be set
    const firstRequest = getRequestInput(mockFetch);
    expect(firstRequest.headers.get('X-Test-Auth')).toBe('test-token');

    expect(mockFetch).toHaveBeenCalledTimes(2);
    expect(timing.sleeps).toEqual([100]);
  });
});
