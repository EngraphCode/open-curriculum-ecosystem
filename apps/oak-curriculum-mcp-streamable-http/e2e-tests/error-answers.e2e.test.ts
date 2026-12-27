/**
 * E2E tests for what a failed request leaves behind: the answer the client
 * gets, everything the server's process writes, and every Sentry envelope.
 *
 * The app runs in a process of its own with `NODE_ENV=production`, because
 * Express prints an error that reaches its final handler to stderr in every
 * environment but `test`, and only the process's own streams show that.
 */
import { beforeAll, describe, expect, it } from 'vitest';

import { ADDRESS, BODY_WORD, CORRELATION_ID, PARENT_TRACE } from './helpers/failed-requests.js';
import { runFailedRequests, type FailedRequestsRun } from './helpers/run-failed-requests.js';

/** The start of the message that the diagnostic route throws. */
const THROWN_MESSAGE = '[test-error] unhandled error';

describe('a request that fails', () => {
  let run: FailedRequestsRun;

  beforeAll(async () => {
    run = await runFailedRequests();
  }, 60_000);

  it('answers a malformed body with its status in JSON, and nothing of the request', () => {
    const { malformed } = run.answers;

    expect(malformed.status).toBe(400);
    expect(malformed.contentType).toContain('application/json');
    expect(malformed.body).toBe('{"error":"Bad Request"}');
  });

  it('logs the type and status of a malformed body, and writes nothing of its text', () => {
    const written = run.stdout + run.stderr;

    expect(run.stdout).toContain('entity.parse.failed, status 400');
    expect(written).not.toContain(BODY_WORD);
    expect(written).not.toContain(ADDRESS);
  });

  it('sends Sentry the type and status of a malformed body, and nothing of its text', () => {
    const sent = run.envelopes.join('\n');

    expect(sent).toContain('entity.parse.failed, status 400');
    expect(sent).not.toContain(BODY_WORD);
  });

  it('sends no address in an envelope, and keeps the trace and sampling values the caller gave', () => {
    const continued = run.envelopes.filter((envelope) =>
      envelope.split('\n')[0]?.includes(PARENT_TRACE.traceId),
    );

    expect(continued).not.toHaveLength(0);
    expect(continued.join('\n')).toContain(`"sample_rand":"${PARENT_TRACE.sampleRand}"`);
    expect(run.envelopes.join('\n')).not.toContain(ADDRESS);
  });

  it('answers an unsupported charset with 415, and writes and sends its address nowhere', () => {
    const { charset } = run.answers;
    // The parser puts the charset into its message in capitals.
    const everything = [run.stdout, run.stderr, ...run.envelopes].join('\n').toLowerCase();

    expect(charset.status).toBe(415);
    expect(charset.body).toBe('{"error":"Unsupported Media Type"}');
    expect(run.stdout).toMatch(/unsupported charset [^\n]*\[redacted-email\]/);
    expect(everything).not.toContain(ADDRESS);
  });

  it('answers an ordinary thrown error with 500 in JSON, without its message', () => {
    const { thrown } = run.answers;

    expect(thrown.status).toBe(500);
    expect(thrown.contentType).toContain('application/json');
    expect(thrown.body).toBe('{"error":"Internal Server Error"}');
  });

  it('logs an ordinary thrown error with its correlation id, and answers with that id', () => {
    const line = run.stdout
      .split('\n')
      .find((entry) => entry.includes('Request error') && entry.includes(THROWN_MESSAGE));

    expect(line ?? 'no such line').toContain(CORRELATION_ID);
    expect(run.answers.thrown.correlationId).toBe(CORRELATION_ID);
  });

  it('sends an ordinary thrown error to Sentry', () => {
    expect(run.envelopes.join('\n')).toContain(THROWN_MESSAGE);
  });

  it('answers a route error with an address in its message without the address', () => {
    expect(run.answers.refused.status).toBe(500);
    expect(run.answers.refused.body).toBe('{"error":"Internal Server Error"}');
  });

  it('cuts the connection when a route fails after its answer has begun', () => {
    expect(run.answers.late.status).toBe(200);
    expect(run.answers.late.body).toBeNull();
  });

  it.each(['refused', 'failed late'])(
    'logs an error that says "%s", and sends it to Sentry, with its address redacted',
    (message) => {
      expect(run.stdout).toContain(`${message} [redacted-email]`);
      expect(run.envelopes.join('\n')).toContain(`${message} [redacted-email]`);
    },
  );

  it('writes nothing to stderr', () => {
    expect(run.stderr).toBe('');
  });
});
