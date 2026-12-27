import { describe, expect, it } from 'vitest';

import { lastErrorHandler, type ErrorAnswerResponse } from './last-error-handler.js';

/** A response that records the answer it is given, and whether it was cut off. */
function recordingResponse(headersSent: boolean) {
  const recorded: {
    status?: number;
    type?: string;
    body?: unknown;
    headers: Record<string, string>;
    destroyed: boolean;
  } = { headers: {}, destroyed: false };
  const res: ErrorAnswerResponse = {
    headersSent,
    destroy() {
      recorded.destroyed = true;
    },
    setHeader(name, value) {
      recorded.headers[name] = value;
    },
    status(code) {
      recorded.status = code;
      return {
        type(name) {
          recorded.type = name;
          return {
            json(body) {
              recorded.body = body;
            },
          };
        },
      };
    },
  };
  return { res, recorded };
}

function answerTo(error: unknown) {
  const { res, recorded } = recordingResponse(false);
  lastErrorHandler(error, {}, res, () => {
    throw new Error('The last error handler passed the error on');
  });
  return recorded;
}

describe('the last error handler', () => {
  it.each([
    ['a client error', { status: 413 }, 413, 'Payload Too Large'],
    ['a server error', { status: 503 }, 503, 'Service Unavailable'],
    ['an error with statusCode alone', { statusCode: 416 }, 416, 'Range Not Satisfiable'],
    ['a status with no standard phrase', { status: 499 }, 499, 'Error'],
    ['an error with no status', new Error('secret detail'), 500, 'Internal Server Error'],
    ['a status that is no error', { status: 200 }, 500, 'Internal Server Error'],
    ['a status past the range', { status: 600 }, 500, 'Internal Server Error'],
    ['a status that is no whole number', { status: 400.5 }, 500, 'Internal Server Error'],
    ['a status that is text', { status: '404' }, 500, 'Internal Server Error'],
    ['a thrown value that is no object', 'secret detail', 500, 'Internal Server Error'],
  ])('answers %s in JSON with the phrase of its status alone', (_case, error, status, phrase) => {
    expect(answerTo(error)).toStrictEqual({
      status,
      type: 'json',
      body: { error: phrase },
      headers: { 'X-Content-Type-Options': 'nosniff' },
      destroyed: false,
    });
  });

  it('cuts the connection, and answers nothing, once the headers are sent', () => {
    const { res, recorded } = recordingResponse(true);

    lastErrorHandler(new Error('late'), {}, res, () => {
      throw new Error('The last error handler passed the error on');
    });

    expect(recorded).toStrictEqual({ headers: {}, destroyed: true });
  });
});
