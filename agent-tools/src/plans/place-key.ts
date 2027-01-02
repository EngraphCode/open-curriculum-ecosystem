/**
 * The one form in which the names of a place are compared.
 *
 * @packageDocumentation
 */

/** The form in which two names of one place are the same, on a disk that tells no letter case apart too. */
export function keyOf(text: string): string {
  const names = text.normalize('NFC').toLowerCase().normalize('NFC').split('/');
  return `${names.filter((name) => name !== '').join('/')}/`;
}
