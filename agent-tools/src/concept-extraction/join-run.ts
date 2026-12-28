/**
 * Joins what every journal of a run holds: which scans count, and each finding with its id.
 *
 * @packageDocumentation
 */

import { BRIEFS, letterOf, USUAL_BRIEFS } from './briefs.js';
import type { Brief } from './briefs/brief.js';
import { coverageOf, type Coverage } from './coverage.js';
import { joinFindings, type JoinedFinding } from './join-findings.js';
import { findingsInSections, scansIn } from './journals.js';
import type { NamedFinding } from './reading-files.js';
import type { Section } from './split-text.js';

/** One section of a run: the text that it is cut from, its place there, and its own words. */
interface RunSection extends Pick<Section, 'set' | 'ranges'> {
  readonly id: string;
  /** The name of the text. */
  readonly text: string;
  readonly body: string;
}

/** What the scans of a run cover, over all the kinds that there are. */
export interface RunCoverage extends Omit<Coverage<never>, 'counted'> {
  /**
   * The kinds that no scan of a section of this run came back for: nobody looked, no look came back,
   * or its journal was not named. A usual kind among them is also in `notScanned`, once for each
   * section; another is not.
   */
  readonly notLookedFor: readonly string[];
}

/** What a join came to, before anything is written. */
interface JoinedRun {
  readonly named: readonly NamedFinding[];
  /** How many scans opened their section. */
  readonly scans: number;
  readonly coverage: RunCoverage;
}

const idOf = (kind: string, count: number): string =>
  `${letterOf(kind) ?? '?'}${String(count).padStart(4, '0')}`;

/** Give each finding of the run its id: the letter of its kind and a number. */
function nameFindings(
  joined: readonly { readonly name: string; readonly findings: readonly JoinedFinding[] }[],
): readonly NamedFinding[] {
  const counts = new Map<string, number>();
  return joined.flatMap(({ name, findings }) => {
    const ids = findings.map(({ kind }) => {
      const count = (counts.get(kind) ?? 0) + 1;
      counts.set(kind, count);
      return idOf(kind, count);
    });
    return findings.map(({ overlaps, ...one }, i) => ({
      ...one,
      id: ids[i] ?? '',
      text: name,
      mayMatch: overlaps.map((at) => ids[at] ?? ''),
    }));
  });
}

/** The names of some briefs' kinds. */
const kindsOf = (briefs: readonly Brief[]): readonly string[] => briefs.map(({ kind }) => kind);

/**
 * What a run should have looked for, and what nobody looked for.
 *
 * @remarks
 * A run should look for every usual kind. It should look for another kind only if some scan of the
 * run came back for it. `pairs` holds each section with each of those kinds. `notLookedFor` holds
 * every kind, usual or not, that no scan of the run came back for.
 */
export function lookedFor(run: {
  /** The ids of the sections that the run has. */
  readonly sections: readonly string[];
  readonly scans: readonly { readonly section: string; readonly kind: string }[];
  /** The kinds that every run is expected to look for. */
  readonly usual: readonly string[];
  /** Every kind that there is, the usual ones too. */
  readonly all: readonly string[];
}): { readonly pairs: readonly string[]; readonly notLookedFor: readonly string[] } {
  const own = run.scans.filter(({ section }) => run.sections.includes(section));
  const looked = new Set(own.map(({ kind }) => kind));
  const kinds = run.all.filter((kind) => run.usual.includes(kind) || looked.has(kind));
  return {
    pairs: run.sections.flatMap((id) => kinds.map((kind) => `${id} ${kind}`)),
    notLookedFor: run.all.filter((kind) => !looked.has(kind)),
  };
}

/** Join the scans among some results, over all the texts of the run. */
export function joinRun(run: {
  readonly texts: readonly { readonly name: string; readonly text: string }[];
  readonly sections: readonly RunSection[];
  readonly results: readonly unknown[];
}): JoinedRun {
  const scans = scansIn(run.results);
  const { pairs, notLookedFor } = lookedFor({
    sections: run.sections.map(({ id }) => id),
    scans,
    usual: kindsOf(USUAL_BRIEFS),
    all: kindsOf(BRIEFS),
  });
  const { counted, ...coverage } = coverageOf({
    pairs,
    sections: run.sections,
    scans,
  });
  const joined = run.texts.map(({ name, text }) => {
    const sections = run.sections.filter((section) => section.text === name);
    const own = new Set(sections.map(({ id }) => id));
    const findings = findingsInSections(counted, own);
    return { name, findings: joinFindings({ text, sections, findings }) };
  });
  return {
    named: nameFindings(joined),
    scans: counted.length,
    coverage: { ...coverage, notLookedFor },
  };
}
