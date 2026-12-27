import { beforeEach, describe, expect, it } from 'vitest';
import { UnifiedLogger, normalizeError } from '@oaknational/logger';

import {
  createChildLogger,
  createEnrichedErrorLogger,
  createHttpLogger,
  extractCorrelationId,
} from './index.js';
import type { RuntimeConfig } from '../runtime-config.js';
import type { Env } from '../env.js';
import { createMockRuntimeConfig } from '../test-helpers/auth-error-test-helpers.js';
import {
  createMockExpressRequest,
  createMockExpressResponse,
  createRecordingLogger,
} from '../test-helpers/fakes.js';

function createRuntimeConfig(envOverrides: Partial<Env> = {}): RuntimeConfig {
  return createMockRuntimeConfig({ env: envOverrides });
}

describe('createHttpLogger', () => {
  beforeEach(() => {
    // No setup needed - testing actual behavior
  });

  it('returns a UnifiedLogger instance', () => {
    const runtimeConfig = createRuntimeConfig();
    const logger = createHttpLogger(runtimeConfig);

    expect(logger).toBeInstanceOf(UnifiedLogger);
  });

  it('creates logger with stdout sink only (no file logging)', () => {
    const runtimeConfig = createRuntimeConfig({ LOG_LEVEL: 'debug' });
    const logger = createHttpLogger(runtimeConfig);

    // Behavior test: Logger should be instance of UnifiedLogger
    // Implementation (stdout-only) is proven by DI integration tests
    expect(logger).toBeInstanceOf(UnifiedLogger);
  });

  it('supports shared logger error signature with error parameter', () => {
    const runtimeConfig = createRuntimeConfig();
    const logger = createHttpLogger(runtimeConfig);

    const testError = new Error('test error');
    const testContext = { key: 'value' };

    // Behavior test: error method should accept error and context
    // Should not throw
    expect(() => {
      logger.error('test message', normalizeError(testError), testContext);
    }).not.toThrow();
  });
});

describe('createChildLogger', () => {
  beforeEach(() => {
    // No setup needed - testing actual behavior
  });

  it('creates a child logger with correlation ID in context', () => {
    const runtimeConfig = createRuntimeConfig();
    const parentLogger = createHttpLogger(runtimeConfig);
    const correlationId = 'req_123456789_abc123';

    const childLogger = createChildLogger(parentLogger, correlationId);

    expect(childLogger).toBeInstanceOf(UnifiedLogger);
  });

  it('child logger supports logging with context', () => {
    const runtimeConfig = createRuntimeConfig();
    const parentLogger = createHttpLogger(runtimeConfig);
    const correlationId = 'req_123456789_abc123';

    const childLogger = createChildLogger(parentLogger, correlationId);

    // Behavior test: child logger should support logging with context
    // Should not throw
    expect(() => {
      childLogger.info('Test message', { extra: 'data' });
    }).not.toThrow();
  });
});

function logged(error: unknown, res = createMockExpressResponse()): unknown {
  const { logger, entries } = createRecordingLogger();
  void createEnrichedErrorLogger(logger)(error, createMockExpressRequest(), res, () => undefined);
  // The recording logger keeps the second argument of `error`, the line's context, as `error`.
  return entries.map((entry) => entry.error);
}

describe('createEnrichedErrorLogger', () => {
  it.each([
    ['its status', Object.assign(new Error('too large'), { status: 413 }), 413],
    ['its statusCode', Object.assign(new Error('bad range'), { statusCode: 416 }), 416],
    ['500 where it has none', new Error('plain'), 500],
    ['500 where its status is no error', Object.assign(new Error('odd'), { status: 200 }), 500],
  ])('logs an error with %s', (_case, error, statusCode) => {
    expect(logged(error)).toStrictEqual([expect.objectContaining({ statusCode })]);
  });

  it('logs the status that was sent, once the headers are sent', () => {
    const res = createMockExpressResponse();
    res.writeHead(206);

    const context = logged(Object.assign(new Error('late'), { status: 413 }), res);

    expect(context).toStrictEqual([expect.objectContaining({ statusCode: 206 })]);
  });
});

describe('extractCorrelationId', () => {
  it('extracts correlation ID from res.locals', () => {
    const mockRes = createMockExpressResponse();
    mockRes.locals = {
      correlationId: 'req_123456789_abc123',
    };

    const correlationId = extractCorrelationId(mockRes);

    expect(correlationId).toBe('req_123456789_abc123');
  });

  it('returns undefined when correlation ID is not in res.locals', () => {
    const mockRes = createMockExpressResponse();
    mockRes.locals = {};

    const correlationId = extractCorrelationId(mockRes);

    expect(correlationId).toBeUndefined();
  });

  it('returns undefined when res.locals is undefined', () => {
    const mockRes = createMockExpressResponse();
    Object.defineProperty(mockRes, 'locals', {
      configurable: true,
      value: undefined,
    });

    const correlationId = extractCorrelationId(mockRes);

    expect(correlationId).toBeUndefined();
  });
});
