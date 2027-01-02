/**
 * The faults of files that cannot be read, where one file may have a fault today and another on main.
 *
 * @packageDocumentation
 */

/** What is said of a file. */
interface Told {
  readonly place: string;
  readonly rule: string;
  readonly message: string;
}

/** A fault that was found in reading a file. */
export interface OfReading<T extends Told> {
  readonly fault: T;
  /** Given where it is the file as main has it: the place of that file today. */
  readonly placeNowOfMain?: string;
}

/**
 * The errors that are told. What is wrong with a file on main stands in the first error of the same file
 * today, since it is one file that cannot be read. One with a broken link alone can be read, so there
 * the two are told apart.
 */
export function toldOnce<T extends Told>(found: readonly OfReading<T>[]): readonly T[] {
  const today = found.flatMap(({ fault, placeNowOfMain }) =>
    placeNowOfMain === undefined ? [fault] : [],
  );
  const unread = today.filter(({ rule }) => rule !== 'links-nowhere');
  const firstAt = new Map(unread.toReversed().map((fault) => [fault.place, fault]));
  const withMain = (fault: T): T => {
    const isFirst = firstAt.get(fault.place) === fault;
    const more = isFirst ? found.filter((one) => one.placeNowOfMain === fault.place) : [];
    const message = [fault, ...more.map((one) => one.fault)].map((one) => one.message).join(' ');
    return more.length === 0 ? fault : { ...fault, message };
  };
  const onMainAlone = found.flatMap(({ fault, placeNowOfMain }) =>
    placeNowOfMain === undefined || firstAt.has(placeNowOfMain) ? [] : [fault],
  );
  return [...today.map(withMain), ...onMainAlone];
}
