/**
 * Joins what every journal of a run holds: which scans count, and each finding with its id.
 *
 * @packageDocumentation
 */

import { BRIEFS, USUAL_BRIEFS } from './briefs.js';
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

/** What a join came to, before anything is written. */
interface JoinedRun {
  readonly named: readonly NamedFinding[];
  /** How many scans opened their section. */
  readonly scans: number;
  readonly coverage: Omit<Coverage<never>, 'counted'>;
}

const idOf = (kind: string, count: number): string =>
  `${BRIEFS.find((brief) => brief.kind === kind)?.letter ?? '?'}${String(count).padStart(4, '0')}`;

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

/**
 * The pairs of a section and a kind that the run should have looked through: the usual kinds, and each
 * other kind that some scan of the run looked for.
 */
function pairsOf(
  sections: readonly RunSection[],
  scans: ReturnType<typeof scansIn>,
): readonly string[] {
  const ids = new Set(sections.map(({ id }) => id));
  const looked = new Set(scans.filter(({ section }) => ids.has(section)).map(({ kind }) => kind));
  const kinds = BRIEFS.filter((brief) => USUAL_BRIEFS.includes(brief) || looked.has(brief.kind));
  return sections.flatMap(({ id }) => kinds.map(({ kind }) => `${id} ${kind}`));
}

/** Join the scans among some results, over all the texts of the run. */
export function joinRun(run: {
  readonly texts: readonly { readonly name: string; readonly text: string }[];
  readonly sections: readonly RunSection[];
  readonly results: readonly unknown[];
}): JoinedRun {
  const scans = scansIn(run.results);
  const { counted, ...coverage } = coverageOf({
    pairs: pairsOf(run.sections, scans),
    sections: run.sections,
    scans,
  });
  const joined = run.texts.map(({ name, text }) => {
    const sections = run.sections.filter((section) => section.text === name);
    const own = new Set(sections.map(({ id }) => id));
    const findings = findingsInSections(counted, own);
    return { name, findings: joinFindings({ text, sections, findings }) };
  });
  return { named: nameFindings(joined), scans: counted.length, coverage };
}
