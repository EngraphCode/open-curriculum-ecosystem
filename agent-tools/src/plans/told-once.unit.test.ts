/** Proves that a fault which a file has today and one that it had on main are told as one error. */

import { describe, expect, it } from 'vitest';

import { toldOnce } from './told-once.js';

const fault = (
  place: string,
  message: string,
  rule = 'bad-turtle',
): { readonly place: string; readonly message: string; readonly rule: string } => ({
  place,
  message,
  rule,
});
const onMain = (place: string, placeNow = place) => ({
  fault: fault(place, 'Bad on main.', 'unreadable-on-main'),
  placeNowOfMain: placeNow,
});

describe('the faults of files, today and on main', () => {
  it('are one error where the file is the same, which tells both', () => {
    expect(toldOnce([{ fault: fault('a', 'Bad today.') }, onMain('a')])).toStrictEqual([
      fault('a', 'Bad today. Bad on main.'),
    ]);
  });

  it('are one error where the file was moved since', () => {
    expect(toldOnce([onMain('old', 'new'), { fault: fault('new', 'Bad today.') }])).toStrictEqual([
      fault('new', 'Bad today. Bad on main.'),
    ]);
  });

  it('are as many errors as the file has faults today, and the first tells that of main', () => {
    const today = [{ fault: fault('a', 'One.') }, { fault: fault('a', 'Two.') }];

    expect(toldOnce([...today, onMain('a')])).toStrictEqual([
      fault('a', 'One. Bad on main.'),
      fault('a', 'Two.'),
    ]);
  });

  it.each([
    ['another file is at fault today', fault('b', 'Bad today.')],
    ['the file can be read today and has a broken link', fault('a', 'Broken.', 'links-nowhere')],
  ])('are two errors where %s', (_, today) => {
    expect(toldOnce([{ fault: today }, onMain('a')])).toStrictEqual([today, onMain('a').fault]);
  });
});
