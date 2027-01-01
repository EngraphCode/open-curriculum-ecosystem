/**
 * What stands under the front matter of a page, said in Turtle: each section in entries, and who gains
 * as data.
 *
 * @packageDocumentation
 */

import { PART_LABELS, readGains, WHO_GAINS, type Gain } from '../../gain-facts.js';
import { PLAN, PLAN_BASE } from '../../vocabulary.js';
import { typed, unknownTerm } from './turtle-names.js';
import { say, sayProse, type Writing } from './writing.js';

const SUMMARY = `${PLAN}summary`;
const FENCE = /^ {0,3}(```|~~~)/u;
const HEADING = /^ {0,3}(#{1,2})[ \t]+(\S.*)$/u;
const CLOSING_SIGNS = / #+$/u;

interface Section {
  readonly heading: string | undefined;
  /** 0 before the first heading. */
  readonly level: number;
  readonly lines: string[];
}

/** The fence that is open after a line. */
function fenceAfter(line: string, open: string | undefined): string | undefined {
  const mark = FENCE.exec(line)?.[1];
  if (mark === undefined) {
    return open;
  }
  if (open === undefined) {
    return mark;
  }
  return open === mark ? undefined : open;
}

/** The sections of a page, the text before the first heading among them. */
function sectionsOf(lines: readonly string[]): readonly Section[] {
  let last: Section = { heading: undefined, level: 0, lines: [] };
  const sections = [last];
  let fence: string | undefined;
  for (const line of lines) {
    fence = fenceAfter(line, fence);
    const [, signs, heading] = HEADING.exec(line) ?? [];
    if (fence === undefined && signs !== undefined && heading !== undefined) {
      const words = heading.trimEnd().replace(CLOSING_SIGNS, '').trimEnd();
      last = { heading: words, level: signs.length, lines: [] };
      sections.push(last);
    } else {
      last.lines.push(line);
    }
  }
  return sections;
}

/** Say of one gain who it is, and each part that it has. */
function sayGain(writing: Writing, gain: string, place: number, { who, parts }: Gain): void {
  say(writing, gain, 'a', ['p:Gain']);
  say(writing, gain, 'p:place', [String(place)]);
  say(writing, gain, 'p:who', [JSON.stringify(who)]);
  for (const [name] of PART_LABELS) {
    const text = parts.find((part) => part.name === name)?.text;
    if (text === '') {
      say(writing, gain, `p:${name}`, ['""']);
    } else if (text !== undefined) {
      sayProse(writing, gain, PLAN + name, text);
    }
  }
}

/** Say who gains as data, or in entries where the page has more there than gains, or a part twice. */
function sayGains(writing: Writing, plan: string, text: string): void {
  const { gains, notRead } = readGains(text);
  const isTwice = gains.some(
    ({ parts }) => new Set(parts.map(({ name }) => name)).size < parts.length,
  );
  if (gains.length === 0 || notRead.length > 0 || isTwice) {
    sayProse(writing, plan, WHO_GAINS, text);
    return;
  }
  const named = gains.map((gain, index) => {
    const place = index + 1;
    return { gain, place, name: `<${PLAN_BASE}${writing.plan}/gain/${String(place)}>` };
  });
  say(
    writing,
    plan,
    'p:hasGain',
    named.map(({ name }) => name),
  );
  for (const { gain, place, name } of named) {
    sayGain(writing, name, place, gain);
  }
}

/** The property of a section. One whose heading is none of a plan gets a property by that name. */
function propertyOf(
  { heading, level }: Section,
  isTitle: boolean,
  { terms, lost }: Writing,
): string {
  if (heading === undefined || isTitle) {
    return SUMMARY;
  }
  const known = [...terms.headings].find(([, one]) => one === heading)?.[0];
  if (known !== undefined && level === 2) {
    return known;
  }
  lost.add('a heading that is no section, given as a property with its name');
  return unknownTerm(heading);
}

/** Say the text of one section, which stands there for the first time or not. */
function saySection(
  writing: Writing,
  plan: string,
  { property, text, isAgain }: { property: string; text: string; isAgain: boolean },
): void {
  if (isAgain) {
    writing.lost.add('a section that stands twice, given as two texts');
  }
  if (isAgain || !writing.prose.has(property)) {
    say(writing, plan, typed(property), [JSON.stringify(text)]);
  } else if (property === WHO_GAINS) {
    sayGains(writing, plan, text);
  } else {
    sayProse(writing, plan, property, text);
  }
}

/** Say all that stands under the front matter. */
export function sayPage(
  writing: Writing,
  plan: string,
  page: readonly string[],
  title: string | undefined,
): void {
  const sections = sectionsOf(page);
  const heading = sections.find(({ level }) => level === 1);
  if (heading?.heading !== title) {
    writing.lost.add('a first heading that is not the title, or none');
  }
  const seen = new Set<string>();
  for (const section of sections) {
    const property = propertyOf(section, section === heading, writing);
    const text = section.lines.join('\n').trim();
    if (text !== '') {
      saySection(writing, plan, { property, text, isAgain: seen.has(property) });
      seen.add(property);
    } else if (section.level === 2) {
      writing.lost.add('a section with no text');
    }
  }
}
