import { Buffer } from 'node:buffer';

import { ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { decodeText } from './decode-text.js';

describe('decodeText', () => {
  it('gives the text of UTF-8 bytes', () => {
    expect(decodeText(Buffer.from('é'), 'the file')).toEqual(ok('é'));
  });

  it('refuses other bytes, which a rewrite would change', () => {
    const decoded = decodeText(Buffer.from([0x22, 0xe9, 0x22]), 'the file');
    expect(decoded.ok ? '' : decoded.error.message).toBe('the file is not valid UTF-8');
  });
});
