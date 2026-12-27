import type { NodeOptions } from '@sentry/node';
import { redactText } from '@oaknational/observability';
import { typeSafeEntries } from '@oaknational/type-helpers';

type SentryErrorEvent = Parameters<NonNullable<NodeOptions['beforeSend']>>[0];

/** The SDK's own notes on an event, of which the sampling context is one part. */
export type SentryProcessingMetadata = NonNullable<SentryErrorEvent['sdkProcessingMetadata']>;

/**
 * Redact the text of the dynamic sampling context, which the SDK writes into
 * the envelope's header after the hooks have run. The SDK takes its
 * `transaction` from the name of the root span or from the caller's `baggage`
 * header. The rest of the metadata stays in the process, and is kept as it is.
 */
export function redactProcessingMetadata(
  metadata: SentryProcessingMetadata | undefined,
): SentryProcessingMetadata | undefined {
  if (!metadata?.dynamicSamplingContext) {
    return metadata;
  }

  const dynamicSamplingContext = { ...metadata.dynamicSamplingContext };

  for (const [key, value] of typeSafeEntries(dynamicSamplingContext)) {
    if (value !== undefined) {
      dynamicSamplingContext[key] = redactText(value);
    }
  }

  return { ...metadata, dynamicSamplingContext };
}
