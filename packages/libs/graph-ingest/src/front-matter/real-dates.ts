/**
 * Whether a text is a date, or a date and time, that there is, in the pattern of
 * XML Schema. A date may have no zone. A time must have one, because a query that
 * compares a time without a zone with the present drops it without a word. It has
 * nine digits after the point at most, because an engine drops one with many more
 * in the same way.
 *
 * @packageDocumentation
 */

const XSD = 'http://www.w3.org/2001/XMLSchema#';
const DAY = /^\d{4}-\d\d-\d\d$/u;
const TIME = /^(?:[01]\d|2[0-3])(?::[0-5]\d){2}(?:\.\d+)?$/u;
const LONG_FRACTION = /\.\d{10}/u;
const ZONE = /(?:Z|[+-](?:0\d|1[0-3]):[0-5]\d|[+-]14:00)$/u;

/** Say which of the two a value should be by its type and is not, or what else is wrong with a time. */
export function unrealDate(
  type: unknown,
  value: unknown,
): 'date' | 'time' | 'fraction' | 'zone' | undefined {
  const typed = typeof value === 'string' ? value : '';
  const text = typed.replace(ZONE, '');
  if (type === `${XSD}date`) {
    return isRealDay(text) ? undefined : 'date';
  }
  if (type === `${XSD}dateTime`) {
    return isRealTime(text) ? timeFault(typed) : 'time';
  }
  return undefined;
}

function timeFault(time: string): 'fraction' | 'zone' | undefined {
  if (LONG_FRACTION.test(time)) {
    return 'fraction';
  }
  return ZONE.test(time) ? undefined : 'zone';
}

function isRealTime(text: string): boolean {
  const [day = '', time = '', ...rest] = text.split('T');
  return isRealDay(day) && TIME.test(time) && rest.length === 0;
}

/** A day past the end of its month is read as one of the next month, or as none. */
function isRealDay(text: string): boolean {
  const day = new Date(`${text}T00:00:00Z`);
  return DAY.test(text) && !Number.isNaN(day.getTime()) && day.toISOString().startsWith(text);
}
