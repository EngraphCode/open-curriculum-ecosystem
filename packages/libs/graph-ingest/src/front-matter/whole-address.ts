/**
 * Which text is a whole address, by the grammar of RFC 3987.
 *
 * What reads the graph next refuses the whole graph for one address that is not
 * well formed, so each is held to the grammar while its file is still known.
 *
 * @packageDocumentation
 */

const SCHEME = /^[A-Za-z][A-Za-z0-9+.-]*:/u;

/** A percent sign that begins no code of two digits. */
const LOOSE_PERCENT = /%(?![0-9A-Fa-f]{2})/u;

/** The characters beyond ASCII that an address may hold in any part. */
const BEYOND_ASCII = [
  String.raw`\u{A0}-\u{D7FF}\u{F900}-\u{FDCF}\u{FDF0}-\u{FFEF}`,
  // The last two characters of each plane are none, and the first of plane 14 are tags.
  ...Array.from({ length: 14 }, (_, index) => {
    const plane = (index + 1).toString(16);
    return String.raw`\u{${plane}${plane === 'e' ? '1' : '0'}000}-\u{${plane}FFFD}`;
  }),
].join('');
const PRIVATE = String.raw`\u{E000}-\u{F8FF}\u{F0000}-\u{FFFFD}\u{100000}-\u{10FFFD}`;
const PLAIN = String.raw`A-Za-z0-9._~!$&'()*+,;=%\-${BEYOND_ASCII}`;

const HOST = new RegExp(`^(?:[${PLAIN}:]*@)?[${PLAIN}]*(?::[0-9]*)?$`, 'u');
const PATH = new RegExp(`^[${PLAIN}:@/]*$`, 'u');
const QUERY = new RegExp(`^[${PLAIN}:@/?${PRIVATE}]*$`, 'u');
const FRAGMENT = new RegExp(`^[${PLAIN}:@/?]*$`, 'u');

/** Cut a text at the first of a mark, which goes with neither part. */
function cutAt(text: string, mark: string): readonly [string, string] {
  const at = text.indexOf(mark);
  return at === -1 ? [text, ''] : [text.slice(0, at), text.slice(at + mark.length)];
}

/** Whether a text is a path, with the host before it where it begins with `//`. */
function isPlace(text: string): boolean {
  if (!text.startsWith('//')) {
    return PATH.test(text);
  }
  const [host, path] = cutAt(text.slice(2), '/');
  return HOST.test(host) && PATH.test(path);
}

/**
 * Whether a text is a whole address. A host written as a number in square
 * brackets is not taken for one, though the grammar has it.
 */
export function isWholeAddress(text: string): boolean {
  const scheme = SCHEME.exec(text)?.[0];
  if (scheme === undefined || LOOSE_PERCENT.test(text)) {
    return false;
  }
  const [start, fragment] = cutAt(text.slice(scheme.length), '#');
  const [place, query] = cutAt(start, '?');
  return isPlace(place) && QUERY.test(query) && FRAGMENT.test(fragment);
}
