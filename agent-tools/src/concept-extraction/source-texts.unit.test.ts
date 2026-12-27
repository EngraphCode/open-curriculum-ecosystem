import { describe, expect, it } from 'vitest';

import { decodeText, refuseSameNames } from './source-texts.js';

const bytes = (text: string): Uint8Array => new TextEncoder().encode(text);

describe('refuseSameNames', () => {
  it('names both paths where two texts would share one file on some disks', () => {
    const refused = refuseSameNames(['a/Guide.md', 'other.md', 'b/guide.md']);
    expect(refused.ok ? '' : refused.error.message).toMatch(/a\/Guide\.md.*b\/guide\.md/);
  });

  it('takes texts whose names differ', () => {
    expect(refuseSameNames(['a/guide.md', 'a/guide-2.md']).ok).toBe(true);
  });
});

describe('decodeText', () => {
  it('reads plain text in UTF-8', () => {
    expect(decodeText(bytes('Café — open'))).toStrictEqual({ ok: true, value: 'Café — open' });
  });

  it.each([
    ['bytes that are no UTF-8', new Uint8Array([0x25, 0x50, 0x44, 0x46, 0xff, 0xfe])],
    ['a null character', bytes('PDF\0')],
  ])('refuses %s', (_, content) => {
    expect(decodeText(content).ok).toBe(false);
  });
});
