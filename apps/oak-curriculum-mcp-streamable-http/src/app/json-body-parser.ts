/**
 * The JSON body parser, with errors that hold no text of the body.
 *
 * @remarks
 * The error of Express's parser holds text of the body. It is replaced here,
 * before the parser's `next` runs, because that is the first place to read it:
 * Sentry's Express instrumentation takes the message for its span there, and
 * Sentry's error handler and the logger follow.
 */
import { json, type RequestHandler } from 'express';

const PARSE_FAILED = 'entity.parse.failed';

/**
 * A body that could not be parsed, told by the parser's type and status.
 *
 * It has no `cause` on purpose: the parser's error quotes the body.
 */
class BodyParseError extends Error {
  readonly type = PARSE_FAILED;
  readonly status = 400;

  constructor() {
    super(`Request body could not be parsed (${PARSE_FAILED}, status 400)`);
    this.name = 'BodyParseError';
  }
}

/** Replaces a parse failure by a {@link BodyParseError}; any other value is passed on as it is. */
export function withoutBodyText(error: unknown): unknown {
  const isParseFailure =
    typeof error === 'object' && error !== null && 'type' in error && error.type === PARSE_FAILED;
  return isParseFailure ? new BodyParseError() : error;
}

/** Creates the middleware that parses JSON request bodies. */
export function createJsonBodyParser(): RequestHandler {
  const parse = json({ limit: '1mb' });
  // Named as Express's own, since Sentry names the middleware's span by it.
  return function jsonParser(req, res, next) {
    parse(req, res, (error?: unknown) => {
      next(withoutBodyText(error));
    });
  };
}
