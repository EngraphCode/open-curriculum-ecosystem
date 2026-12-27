/**
 * How a session or an agent began: what it held at its first request and at its first act, which
 * files it had read by then, and whether it had read a page before its first edit of code.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import type { ToolCall } from './tool-calls.js';
import { isBrief, type Row } from './transcript.js';
import type { Used } from './usage.js';

/** A call of the model, made whole from its rows. */
export interface Call {
  readonly key: string;
  readonly at: string;
  /** None where no row of it gives a usage. */
  readonly used: Used | undefined;
  readonly tools: readonly ToolCall[];
}

/** The calls that are counted for one session or agent, and all its rows, in their order. */
export interface Work {
  readonly calls: readonly Call[];
  readonly rows: readonly Row[];
}

/** A file, and how much of it was read. */
export interface FileRead {
  readonly path: string;
  readonly characters: number;
}

/** How the work began. */
export interface Start {
  /** The tokens at the first request; none where it gives no usage. */
  readonly first: number | undefined;
  /** The first act; none where there is none. */
  readonly act: { readonly name: string; readonly held: number | undefined } | undefined;
  /** The tokens at the last request; none where it gives no usage. */
  readonly last: number | undefined;
  /** How many times the context was cut before the act, or at all where there is none. */
  readonly cuts: number;
  /** The files read before the act, or at all where there is none: the largest first. */
  readonly files: readonly FileRead[];
}

/** Whether a page was read before the first edit of code, or at all where there is none. */
interface PageRead {
  readonly edit: ToolCall | undefined;
  readonly how: 'read' | 'named in a shell command' | 'not read';
  /** None where there is no brief. */
  readonly isInBrief: boolean | undefined;
}

const ACTS: ReadonlySet<string> = new Set(['Edit', 'Write', 'NotebookEdit', 'Agent']);
const isAct = ({ name }: ToolCall): boolean => ACTS.has(name);

const CODE: ReadonlySet<string> = new Set(['.ts', '.tsx', '.js', '.mjs', '.css', '.py', '.sh']);

const isCodeEdit = ({ name, path: file = '' }: ToolCall): boolean =>
  (name === 'Edit' || name === 'Write') &&
  CODE.has(path.extname(file)) &&
  !path.dirname(file).split('/').includes('scratchpad');

/** The first tool call of a kind, and the calls before the one that holds it: all, where none does. */
function untilFirst(
  { calls }: Work,
  isWanted: (tool: ToolCall) => boolean,
): { readonly before: readonly Call[]; readonly call?: Call; readonly tool?: ToolCall } {
  const place = calls.findIndex(({ tools }) => tools.some(isWanted));
  const call = calls[place];
  return call === undefined
    ? { before: calls }
    : { before: calls.slice(0, place), call, tool: call.tools.find(isWanted) };
}

/** Each `Read` in the calls that gave something, once. */
function readsIn(calls: readonly Call[], rows: readonly Row[]): readonly FileRead[] {
  const sizes = new Map(
    rows
      .flatMap((row) => (row.kind === 'user' ? row.results : []))
      .map(({ id, characters }) => [id, characters]),
  );
  const reads = new Map<string, FileRead>();
  for (const { id, name, path: file } of calls.flatMap(({ tools }) => tools)) {
    const characters = sizes.get(id);
    if (name === 'Read' && file !== undefined && characters !== undefined) {
      reads.set(id, { path: file, characters });
    }
  }
  return [...reads.values()];
}

/** Each file once, with all that was read of it, the largest first. */
function byFile(reads: readonly FileRead[]): readonly FileRead[] {
  const files = new Map<string, number>();
  for (const { path: file, characters } of reads) {
    files.set(file, (files.get(file) ?? 0) + characters);
  }
  return [...files]
    .map(([file, characters]) => ({ path: file, characters }))
    .toSorted((a, b) => b.characters - a.characters);
}

/** How many times the context was cut before a call, or at all where there is none. */
function cutsBefore(rows: readonly Row[], call: Call | undefined): number {
  const place = rows.findIndex((row) => row.kind === 'call' && row.key === call?.key);
  const before = place === -1 ? rows : rows.slice(0, place);
  return before.filter(({ kind }) => kind === 'cut').length;
}

const heldAt = (call: Call | undefined): number | undefined => call?.used?.held;

/** How the work began; none where no call was made. */
export function startOf(work: Work): Start | undefined {
  const { calls, rows } = work;
  if (calls.length === 0) {
    return undefined;
  }
  const { before, call, tool } = untilFirst(work, isAct);
  return {
    first: heldAt(calls[0]),
    act: tool && { name: tool.name, held: heldAt(call) },
    last: heldAt(calls.at(-1)),
    cuts: cutsBefore(rows, call),
    files: byFile(readsIn(before, rows)),
  };
}

/**
 * Whether a text names a page, and not one whose longer name holds the page's. A page that begins
 * with a slash begins a name wherever it stands.
 */
function names(text: string, page: string): boolean {
  const parts = text.split(page);
  const isWhole = page.startsWith('/');
  return parts
    .slice(1)
    .some(
      (after, place) =>
        (isWhole || !/[\w.-]$/u.test(parts[place] ?? '')) && !/^(?:[\w-]|\.\w)/u.test(after),
    );
}

/** How the calls came by a page, given by the end of its path. */
function howRead(calls: readonly Call[], rows: readonly Row[], page: string): PageRead['how'] {
  const reads = readsIn(calls, rows).map((file) => file.path);
  if (reads.some((file) => file.endsWith(page) && names(file, page))) {
    return 'read';
  }
  const commands = calls.flatMap(({ tools }) => tools).flatMap(({ command }) => command ?? []);
  return commands.some((command) => names(command, page)) ? 'named in a shell command' : 'not read';
}

/** Whether a page, given by the end of its path, was read before the first edit of code. */
export function pageRead(work: Work, page: string): PageRead {
  const { before, tool } = untilFirst(work, isCodeEdit);
  const brief = work.rows.find(isBrief);
  return {
    edit: tool,
    how: howRead(before, work.rows, page),
    isInBrief: brief && names(brief.text, page),
  };
}
