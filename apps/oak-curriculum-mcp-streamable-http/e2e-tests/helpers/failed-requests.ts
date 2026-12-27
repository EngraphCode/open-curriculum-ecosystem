/** The requests that fail, and what comes back over the program's channel. */
import { z } from 'zod';

/** Opens the diagnostic route that throws from application code. */
export const DIAGNOSTIC_SECRET = 'failed-requests-secret';

/** Made-up text that stands in the malformed request, to be found nowhere after it. */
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

interface FailedRequest {
  readonly path: string;
  readonly headers: Readonly<Record<string, string>>;
  readonly body: string;
}

export const FAILED_REQUESTS: Readonly<Record<'malformed' | 'thrown', FailedRequest>> = {
  malformed: {
    path: '/mcp',
    headers: {
      accept: 'application/json, text/event-stream',
      'sentry-trace': `${PARENT_TRACE.traceId}-0123456789abcdef-1`,
      baggage: PARENT_BAGGAGE,
    },
    body: `{"a": ${BODY_WORD} ${ADDRESS}}`,
  },
  thrown: {
    path: '/test-error?mode=unhandled',
    headers: { 'x-test-error-secret': DIAGNOSTIC_SECRET, 'x-correlation-id': CORRELATION_ID },
    body: '{}',
  },
};

const AnswerSchema = z.object({
  status: z.number(),
  contentType: z.string().nullable(),
  correlationId: z.string().nullable(),
  body: z.string(),
});

/** What the client got. */
export type Answer = z.infer<typeof AnswerSchema>;

/** What the program sends its parent. */
export const ReportSchema = z.object({
  answers: z.object({ malformed: AnswerSchema, thrown: AnswerSchema }),
  envelopes: z.array(z.string()),
});
