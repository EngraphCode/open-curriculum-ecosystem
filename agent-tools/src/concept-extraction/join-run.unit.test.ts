import { describe, expect, it } from 'vitest';

import { lookedFor } from './join-run.js';

const run = { sections: ['s001', 's002'], usual: ['rule'], all: ['rule', 'joke'] };

describe('lookedFor', () => {
  it('expects a kind in every section once some section was scanned for it', () => {
    const scans = [
      { section: 's001', kind: 'rule' },
      { section: 's001', kind: 'joke' },
    ];
    expect(lookedFor({ ...run, scans })).toStrictEqual({
      pairs: ['s001 rule', 's001 joke', 's002 rule', 's002 joke'],
      notLookedFor: [],
    });
  });

  it('only says that nobody looked, for a kind outside the usual ones with no scan', () => {
    const scans = [{ section: 's001', kind: 'rule' }];
    expect(lookedFor({ ...run, scans })).toStrictEqual({
      pairs: ['s001 rule', 's002 rule'],
      notLookedFor: ['joke'],
    });
  });

  it('expects a usual kind with no scan, and says that nobody looked for it', () => {
    expect(lookedFor({ ...run, all: ['rule'], scans: [] })).toStrictEqual({
      pairs: ['s001 rule', 's002 rule'],
      notLookedFor: ['rule'],
    });
  });

  it('counts a scan of a section that the run lacks for nothing', () => {
    const scans = [
      { section: 's001', kind: 'rule' },
      { section: 's009', kind: 'joke' },
    ];
    expect(lookedFor({ ...run, scans })).toStrictEqual({
      pairs: ['s001 rule', 's002 rule'],
      notLookedFor: ['joke'],
    });
  });
});
