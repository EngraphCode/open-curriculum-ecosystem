/**
 * Pure layout for the Claude Code statusline.
 *
 * @remarks
 * Assembles the statusline from already-gathered values. Holds no I/O: the
 * adapter (`statusline-identity.ts`) gathers the git facts and session shape and
 * delegates here. Segment colouring lives in `statusline-segments.ts`; this file
 * owns only the line/row layout.
 *
 * Row order puts the short, fixed-width segments first — identity (with
 * indicators) on one row, then the model with the usage gauges (context %,
 * then the Claude.ai rate limits) on the next, so usage reads beside what is
 * doing the work — and the labelled git-location rows last, all plain. A loud
 * error token, when present, leads the output in any layout so it cannot be
 * missed.
 *
 * The git-location rows come pre-composed from `statusline-segments.ts`: the
 * checkout name then its branch when the session's checkout is the only relevant
 * location, or the primary checkout's name, its `primary:`-prefixed branch, and a
 * worktree row (name and branch) when the session sits in a linked worktree.
 * Without a logo these render as plain lines after the summary; with a logo they
 * sit to the right of the logo's rows, and a location row beyond the logo's last
 * row renders as a bare line so it is never dropped. In a window too narrow for
 * both, the logo gives way to the text. The logo itself is passed in
 * as data (`logo.ts`); this file knows none by name.
 *
 * @packageDocumentation
 */

import { stripVTControlCharacters } from 'node:util';

import { frameAt, paintRow, rowWidth, type Logo, type LogoFrame } from './logo.js';
import { DIM, RESET } from './statusline-ansi.js';
import {
  buildSegments,
  joinPresent,
  type Segments,
  type StatuslineParts,
} from './statusline-segments.js';
import { roomFor, widthOf } from './statusline-width.js';

export type { StatuslineParts } from './statusline-segments.js';

/** Gap between the logo column and the segment text, in the multi-row layout. */
const LOGO_GAP = '  ';
/** Default rule glyph for the logo separator row, tiled to the logo width. */
const LOGO_SEPARATOR_GLYPH = '_';

/** Optional presentation controls for {@link renderStatusline}. */
export interface StatuslineRenderOptions {
  /** The line naming the sessions that need the human engineer, drawn above the rest in any layout. */
  readonly needsYou?: string;
  /** The line saying what this session is doing now, drawn below the rest in any layout. */
  readonly doing?: string;
  /** The window's width as the `COLUMNS` variable gives it. Without one, nothing is cut short. */
  readonly columns?: string;
  /** The logo to draw in a column on the left, where it takes nothing from the text beside it. */
  readonly logo?: Logo;
  /** The session's redraw count, which selects the logo's frame; defaults to 0. */
  readonly logoFrame?: number;
  /**
   * Rule glyph for the horizontal separator beneath the logo block. **On by
   * default** (omit for the default glyph); tiled and trimmed to the active
   * logo's display width. Pass an empty string to suppress the rule. Only the
   * logo layout carries it.
   */
  readonly logoSeparator?: string;
}

/**
 * Assemble the statusline from gathered segment values.
 *
 * @param parts - The resolved segment values.
 * @param options - Optional presentation controls (the logo and its frame).
 * @returns The ANSI-coloured statusline (multi-line without a logo; the
 *   logo-column rows with a trailing separator with one).
 *
 * @example
 * ```ts
 * renderStatusline({
 *   identity: 'Fragrant Creeping Sapling',
 *   dir: 'oak-wt-eef',
 *   branch: 'feat/eef-explore-evidence',
 *   dirty: true,
 *   worktree: 'oak-wt-eef',
 *   usedPercentage: 12,
 *   model: 'Opus 4.7',
 *   sessionShape: undefined,
 *   presence: 'here',
 *   coordinationBranch: 'coordination/worktree-pilot',
 *   coordinationPlace: 'oak-open-curriculum-ecosystem',
 *   error: undefined,
 * });
 * // → identity row with the icon, "Opus 4.7 · ctx:12%" row, then the plain primary name,
 * //   its "primary:" branch, and the worktree's name-and-branch row.
 * ```
 */
export function renderStatusline(
  parts: StatuslineParts,
  options: StatuslineRenderOptions = {},
): string {
  const room = roomFor(options.columns);
  const rows =
    renderWithLogo(buildSegments(parts, Number.POSITIVE_INFINITY), room, options) ??
    renderNoLogo(buildSegments(parts, room));
  return [options.needsYou, rows, options.doing].filter((line) => line !== undefined).join('\n');
}

/**
 * Whether the logo, its gap and the widest text beside it all fit. A row below the
 * logo's last one is not beside it.
 */
function logoFits(frame: LogoFrame, rowTexts: readonly string[], room: number): boolean {
  const logoWidth = Math.max(0, ...frame.map((row) => rowWidth(row)));
  const beside = rowTexts.slice(0, frame.length);
  const textWidth = Math.max(0, ...beside.map((row) => widthOf(stripVTControlCharacters(row))));
  return logoWidth + LOGO_GAP.length + textWidth <= room;
}

/**
 * No-logo layout: a loud error first, the identity/indicator summary, the model
 * row carrying the usage gauges, then the plain labelled location rows. Empty
 * lines (all their segments absent) are dropped so no blank row renders.
 */
function renderNoLogo(seg: Segments): string {
  const summaryLine = joinPresent([seg.identity, seg.marks, seg.indicators, seg.attention]);
  return [seg.error, summaryLine, modelRowWithUsage(seg), ...seg.locationRows]
    .filter((line): line is string => line !== undefined && line.length > 0)
    .join('\n');
}

/**
 * The model row carrying the usage gauges: the model name, then the context
 * gauge, then the rate-limit gauges — e.g.
 * `Opus 4.8 · ctx:61% · s:19%(5h) · w:14%(6d)` (owner direction 2026-07-20,
 * superseding the repo-title placement cycle 1 shipped). Usage reads beside
 * WHAT is doing the work; every location row stays plain. With the model
 * absent the gauges still own the row rather than being dropped.
 */
function modelRowWithUsage(seg: Segments): string {
  return joinPresent([seg.model, seg.context, seg.rateLimits]);
}

/**
 * Logo layout: one rowText per segment-bearing row, zipped with the logo rows by
 * {@link composeWithLogo}. A loud error leads the block in any layout.
 *
 * @param seg - The segments, uncut.
 * @param room - The columns that a row may take.
 * @returns The rows, or `undefined` where there is no logo or no room for it.
 */
function renderWithLogo(
  seg: Segments,
  room: number,
  options: StatuslineRenderOptions,
): string | undefined {
  if (options.logo === undefined) {
    return undefined;
  }
  const rowTexts = [
    joinPresent([seg.identity, seg.marks, seg.indicators, seg.attention]),
    modelRowWithUsage(seg),
    ...seg.locationRows,
  ];
  const frame = frameAt(options.logo, options.logoFrame ?? 0);
  if (!logoFits(frame, rowTexts, room)) {
    return undefined;
  }
  const content = composeWithLogo(frame, rowTexts);
  const separatorRow = buildLogoSeparator(options.logoSeparator, frame);
  const block = separatorRow === undefined ? content : `${content}\n${separatorRow}`;
  return seg.error === undefined ? block : `${seg.error}\n${block}`;
}

/**
 * Compose the logo rows with the per-row segment text. Each logo row always
 * renders (the mark stays whole); the gap and text are appended only when that
 * row has segment text. A segment row beyond the logo's last row — e.g. the
 * worktree row beside a four-row logo — renders as a bare text line below the mark
 * so it is never dropped.
 */
function composeWithLogo(frame: LogoFrame, rowTexts: readonly string[]): string {
  const rowCount = Math.max(frame.length, rowTexts.length);
  const lines: string[] = [];
  for (let index = 0; index < rowCount; index += 1) {
    const logoRow = frame[index];
    const text = rowTexts[index] ?? '';
    if (logoRow === undefined) {
      if (text.length > 0) {
        lines.push(text);
      }
      continue;
    }
    const mark = paintRow(logoRow);
    lines.push(text.length > 0 ? `${mark}${LOGO_GAP}${text}` : mark);
  }
  return lines.join('\n');
}

/**
 * Build the separator rule beneath the logo, tiled and trimmed to the logo's own
 * display width.
 *
 * @param separator - Rule glyph; defaults to {@link LOGO_SEPARATOR_GLYPH} when
 *   `undefined`. An empty string suppresses the rule.
 * @param frame - The frame being drawn; its first row's width sets the rule width.
 * @returns The coloured separator row, or `undefined` when suppressed or no rows.
 */
function buildLogoSeparator(separator: string | undefined, frame: LogoFrame): string | undefined {
  const glyph = separator ?? LOGO_SEPARATOR_GLYPH;
  const firstRow = frame[0];
  if (glyph.length === 0 || firstRow === undefined) {
    return undefined;
  }
  const width = rowWidth(firstRow);
  const rule = [...glyph.repeat(width)].slice(0, width).join('');
  return `${DIM}${rule}${RESET}`;
}
