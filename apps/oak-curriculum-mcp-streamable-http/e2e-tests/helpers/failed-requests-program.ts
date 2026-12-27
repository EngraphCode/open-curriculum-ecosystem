/**
 * The program that `run-failed-requests.ts` runs in a process of its own.
 *
 * It composes the real app with the real Sentry SDK, whose transport keeps
 * each envelope in memory, serves it on loopback, and sends it the requests of
 * `failed-requests.ts`. Its stdout and stderr are left to the app: the answers
 * and the envelopes go to the parent over the IPC channel.
 */
import { once } from 'node:events';
import http from 'node:http';
import { createTransport, init, setupExpressErrorHandler, type NodeOptions } from '@sentry/node';
import { defaultSentryNodeSdk } from '@oaknational/sentry-node';
import { typeSafeEntries } from '@oaknational/type-helpers';

import { createApp } from '../../src/application.js';
import { HttpEnvSchema } from '../../src/env.js';
import { createHttpObservability } from '../../src/observability/http-observability.js';
import { createRuntimeConfigFromValidatedEnv } from '../../src/runtime-config-from-validated-env.js';
import { getScratchStaticRoot } from '../../src/test-helpers/static-root-fixture.js';
import { DIAGNOSTIC_SECRET, FAILED_REQUESTS, type Answer } from './failed-requests.js';

const envelopes: string[] = [];

const inMemoryTransport: NonNullable<NodeOptions['transport']> = (options) =>
  createTransport(options, ({ body }) => {
    envelopes.push(typeof body === 'string' ? body : new TextDecoder().decode(body));
    return Promise.resolve({ statusCode: 200 });
  });

function createLiveObservability() {
  const env = HttpEnvSchema.parse({
    LOG_LEVEL: 'debug',
    OAK_API_KEY: 'stub-api-key',
    OAK_CURRICULUM_MCP_USE_STUB_TOOLS: 'true',
    DANGEROUSLY_DISABLE_AUTH: 'true',
    ELASTICSEARCH_URL: 'https://elasticsearch.invalid',
    ELASTICSEARCH_API_KEY: 'stub-elasticsearch-key',
    APP_VERSION_OVERRIDE: '1.2.3-test',
    TEST_ERROR_SECRET: DIAGNOSTIC_SECRET,
    SENTRY_MODE: 'sentry',
    SENTRY_DSN: 'https://key@example.ingest.sentry.io/123',
    SENTRY_TRACES_SAMPLE_RATE: '1',
    SENTRY_ENABLE_LOGS: 'true',
    SENTRY_RELEASE_OVERRIDE: 'release-under-test',
  });
  const runtimeConfig = createRuntimeConfigFromValidatedEnv(env);
  if (!runtimeConfig.ok) {
    throw new Error(runtimeConfig.error.message);
  }
  const observability = createHttpObservability(runtimeConfig.value, {
    sentrySdk: {
      ...defaultSentryNodeSdk,
      init(options) {
        init({ ...options, transport: inMemoryTransport });
      },
    },
  });
  if (!observability.ok) {
    throw new Error(observability.error.kind);
  }
  return { runtimeConfig: runtimeConfig.value, observability: observability.value };
}

const { runtimeConfig, observability } = createLiveObservability();
const app = await createApp({
  runtimeConfig,
  observability,
  staticRoot: await getScratchStaticRoot(),
  getWidgetHtml: () => '<!doctype html>',
  setupSentryErrorHandler: setupExpressErrorHandler,
});

const server = http.createServer(app).listen(0, '127.0.0.1');
await once(server, 'listening');
const address = server.address();
if (address === null || typeof address === 'string') {
  throw new Error('The server has no TCP address');
}

const answers: Record<string, Answer> = {};
for (const [name, { path, headers, body }] of typeSafeEntries(FAILED_REQUESTS)) {
  const response = await fetch(`http://127.0.0.1:${String(address.port)}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body,
  });
  answers[name] = {
    status: response.status,
    contentType: response.headers.get('content-type'),
    correlationId: response.headers.get('x-correlation-id'),
    body: await response.text(),
  };
}

server.closeAllConnections();
server.close();
await once(server, 'close');
await observability.close();
process.send?.({ answers, envelopes }, () => {
  process.disconnect();
});
