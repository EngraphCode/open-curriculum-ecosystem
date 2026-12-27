/** A number as it is printed. */
export const number = (value: number): string => value.toLocaleString('en-GB');

/** A number with the name of what it counts. */
export const counted = (value: number, one: string, more = `${one}s`): string =>
  `${number(value)} ${value === 1 ? one : more}`;
