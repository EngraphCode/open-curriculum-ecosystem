import { describe, expect, it } from 'vitest';

import { withoutBodyText } from './json-body-parser.js';

/** The error that Express's JSON parser passes on for a body it cannot parse. */
function parserError(): Error {
  return Object.assign(
    new SyntaxError(`Unexpected token 'q', "{"a": quoted"... is not valid JSON`),
    {
      status: 400,
      statusCode: 400,
      type: 'entity.parse.failed',
      body: '{"a": quoted}',
    },
  );
}

describe('withoutBodyText', () => {
  it('replaces a parse failure by an error with its type and status, and no text of the body', () => {
    const replaced = withoutBodyText(parserError());

    expect(replaced).toBeInstanceOf(Error);
    expect(replaced).toMatchObject({ type: 'entity.parse.failed', status: 400 });
    expect(String(replaced)).toContain('entity.parse.failed, status 400');
    expect(JSON.stringify(Object.getOwnPropertyDescriptors(replaced))).not.toContain('quoted');
  });

  it.each([
    [
      'another error of the parser',
      Object.assign(new Error('too large'), { type: 'entity.too.large' }),
    ],
    ['an error with no type', new Error('ordinary')],
    ['no error', undefined],
  ])('passes on %s as it is', (_case, error) => {
    expect(withoutBodyText(error)).toBe(error);
  });
});
