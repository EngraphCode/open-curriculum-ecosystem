/** The requests that fail, and what comes back over the program's channel. */
import { z } from 'zod';

/** Opens the diagnostic route that throws from application code. */
export const DIAGNOSTIC_SECRET = 'failed-requests-secret';

/** Made-up text that stands in the failing requests and errors, to be found nowhere after them. */
export const ADDRESS = 'jane@example.org';
export const BODY_WORD = 'quotedbodyword';

export const CORRELATION_ID = 'req_999888777_abcdef';

/** The trace that the malformed request says it belongs to. */
export const PARENT_TRACE = {
  traceId: '0123456789abcdef0123456789abcdef',
  sampleRand: '0.25',
} as const;

const PARENT_BAGGAGE = [
  `sentry-trace_id=${PARENT_TRACE.traceId}`,
  'sentry-sampled=true',
  `sentry-sample_rand=${PARENT_TRACE.sampleRand}`,
  `sentry-transaction=GET%20%2Fusers%2F${encodeURIComponent(ADDRESS)}`,
].join(',');

/** The routes that fail with an address in their message, before and after they answer. */
export const REFUSING_PATH = '/refuses';
export const LATE_PATH = '/fails-late';

interface FailedRequest {
  /** Which app takes it: the server's own, or the one with the routes that fail. */
  readonly target: 'server' | 'failingRoutes';
  readonly path: string;
  readonly headers: Readonly<Record<string, string>>;
  readonly body: string;
}

type RequestName = 'malformed' | 'charset' | 'thrown' | 'refused' | 'late';

export const FAILED_REQUESTS: Readonly<Record<RequestName, FailedRequest>> = {
  malformed: {
    target: 'server',
    path: '/mcp',
    headers: {
      accept: 'application/json, text/event-stream',
      'sentry-trace': `${PARENT_TRACE.traceId}-0123456789abcdef-1`,
      baggage: PARENT_BAGGAGE,
    },
    body: `{"a": ${BODY_WORD} ${ADDRESS}}`,
  },
  charset: {
    target: 'server',
    path: '/mcp',
    headers: { 'content-type': `application/json; charset="${ADDRESS}"` },
    body: '{}',
  },
  thrown: {
    target: 'server',
    path: '/test-error?mode=unhandled',
    headers: { 'x-test-error-secret': DIAGNOSTIC_SECRET, 'x-correlation-id': CORRELATION_ID },
    body: '{}',
  },
  refused: { target: 'failingRoutes', path: REFUSING_PATH, headers: {}, body: '{}' },
  late: { target: 'failingRoutes', path: LATE_PATH, headers: {}, body: '{}' },
};

const AnswerSchema = z.object({
  status: z.number(),
  contentType: z.string().nullable(),
  correlationId: z.string().nullable(),
  /** `null` where the connection was cut before the body had ended. */
  body: z.string().nullable(),
});

/** What the client got. */
export type Answer = z.infer<typeof AnswerSchema>;

/** What the program sends its parent. */
export const ReportSchema = z.object({
  answers: z.object({
    malformed: AnswerSchema,
    charset: AnswerSchema,
    thrown: AnswerSchema,
    refused: AnswerSchema,
    late: AnswerSchema,
  }),
  envelopes: z.array(z.string()),
});
