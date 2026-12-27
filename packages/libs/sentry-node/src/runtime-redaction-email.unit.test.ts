import type { NodeOptions } from '@sentry/node';
import { describe, expect, it } from 'vitest';
import { createSentryConfig } from './config.js';
import { createSentryInitOptions } from './runtime-sdk.js';

/**
 * Each of the five Sentry hooks, as `createSentryInitOptions` composes them,
 * is given a payload with an e-mail address in every text field that the
 * redaction barrier handles (ADR-160). What leaves the hook holds the mark of
 * the shared redactor in the place of each address.
 */

const ADDRESS = 'jane@example.org';
const MARK = '[redacted-email]';

/** The fields that an error event and a transaction event share. */
const EVENT_FIELDS = {
  message: `message ${ADDRESS}`,
  transaction: `GET /lessons/${ADDRESS}`,
  logentry: { message: `entry ${ADDRESS}`, params: [ADDRESS] },
  exception: { values: [{ type: ADDRESS, value: `refused ${ADDRESS}`, module: ADDRESS }] },
  breadcrumbs: [{ message: `crumb ${ADDRESS}`, data: { contact: ADDRESS } }],
  contexts: { mcp: { contact: ADDRESS } },
  extra: { contacts: [ADDRESS] },
  request: {
    url: `https://example.test/a?email=${ADDRESS}`,
    query_string: `email=${encodeURIComponent(ADDRESS)}`,
    data: { q: ADDRESS },
    cookies: { contact: ADDRESS },
    env: { CONTACT: ADDRESS },
    headers: { from: ADDRESS },
  },
  tags: { contact: ADDRESS, attempt: 2 },
  user: { id: ADDRESS, username: ADDRESS, email: ADDRESS },
};

function createHooks(): NodeOptions {
  const config = createSentryConfig({
    APP_VERSION: '1.0.0-test',
    APP_VERSION_SOURCE: 'APP_VERSION_OVERRIDE',
    SENTRY_MODE: 'sentry',
    SENTRY_DSN: 'https://key@example.ingest.sentry.io/123',
    SENTRY_TRACES_SAMPLE_RATE: '0.5',
    SENTRY_RELEASE_OVERRIDE: 'release-123',
  });

  if (!config.ok || config.value.mode !== 'sentry') {
    throw new Error('Expected a live config');
  }

  return createSentryInitOptions(config.value, { serviceName: 'oak-http' });
}

function expectMarkAndNoAddress(payload: unknown): void {
  const serialised = JSON.stringify(payload);
  expect(serialised).toContain(MARK);
  expect(serialised).not.toContain(ADDRESS);
  expect(serialised).not.toContain(encodeURIComponent(ADDRESS));
}

describe('e-mail addresses in what each Sentry hook passes on', () => {
  it('beforeSend replaces them in every text field, and keeps a tag that is no text', async () => {
    const event = await createHooks().beforeSend?.({ ...EVENT_FIELDS, type: undefined }, {});

    expectMarkAndNoAddress(event);
    expect(event?.tags).toEqual({ contact: MARK, attempt: 2 });
    expect(event?.user).toEqual({ id: MARK, username: MARK, email: MARK });
  });

  it('beforeSendTransaction replaces them in every text field', async () => {
    const event = await createHooks().beforeSendTransaction?.(
      { ...EVENT_FIELDS, type: 'transaction' },
      {},
    );

    expectMarkAndNoAddress(event);
  });

  it('beforeSendSpan replaces them in the description, the data and the status', () => {
    const span = createHooks().beforeSendSpan?.({
      data: { contact: ADDRESS, contacts: [ADDRESS] },
      description: `GET /lessons/${ADDRESS}`,
      status: `refused ${ADDRESS}`,
      span_id: '0123456789abcdef',
      start_timestamp: 0,
      trace_id: '0123456789abcdef0123456789abcdef',
    });

    expectMarkAndNoAddress(span);
    expect(span?.status).toBe(`refused ${MARK}`);
  });

  it('beforeSendLog replaces them in the message and the attributes', () => {
    const log = createHooks().beforeSendLog?.({
      level: 'error',
      message: `no account for ${ADDRESS}`,
      attributes: { contact: ADDRESS },
    });

    expectMarkAndNoAddress(log);
  });

  it('beforeBreadcrumb replaces them in the message and the data', () => {
    const breadcrumb = createHooks().beforeBreadcrumb?.({
      message: `no account for ${ADDRESS}`,
      data: { contact: ADDRESS },
    });

    expectMarkAndNoAddress(breadcrumb);
  });
});
