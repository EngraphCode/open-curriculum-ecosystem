import { lstatSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { z } from 'zod';

import type { PolicyDecision } from './evaluate.js';
import { BLOCKED_PATTERN_MATCH_KINDS } from './match-kinds.js';

/**
 * What a guard says when its checkout's policy is newer than its build: the
 * kinds of entry that this build does not know, told once to each session for
 * each build and set of kinds. An entry of such a kind is matched by its
 * pattern's words alone. The note itself refuses nothing and never fails.
 *
 * @packageDocumentation
 */

const EntriesSchema = z.object({
  hooks: z.object({ preToolUse: z.object({ blocked_patterns: z.array(z.unknown()) }) }),
});
const KindSchema = z.object({ match: z.string() });
const SessionSchema = z.object({ session_id: z.string().min(1) });
const KNOWN: ReadonlySet<string> = new Set(BLOCKED_PATTERN_MATCH_KINDS);

/** The kinds in the policy, as its file is written, that this build does not know; sorted, each once. */
export function unjudgedKindsIn(policy: unknown): readonly string[] {
  const parsed = EntriesSchema.safeParse(policy);
  const entries = parsed.success ? parsed.data.hooks.preToolUse.blocked_patterns : [];
  const kinds = entries.flatMap((entry) => KindSchema.safeParse(entry).data?.match ?? []);
  return [...new Set(kinds)]
    .filter((kind) => !KNOWN.has(kind))
    .toSorted((a, b) => a.localeCompare(b));
}

/** The note for the person and the agent; `checkout` is the one whose guard this is. */
export function unjudgedKindsNote(kinds: readonly string[], checkout: string): string {
  return (
    `[hook-policy] The guard of the checkout ${JSON.stringify(checkout)} was built before its ` +
    `policy: it matches entries of the kind ${kinds.join(', ')} by their pattern's words alone, and judges every other in full. ` +
    'To end this, run `pnpm agent-tools:build` at the top of that checkout; where others share it, ' +
    'tell your coordinator instead.'
  );
}

/** Where the guard keeps what it told last, and which build this is. */
interface Marker {
  readonly build: () => number;
  readonly read: () => string | undefined;
  readonly write: (text: string) => void;
}

/** What an attempt gives, or `undefined` where it throws. */
function attempt<T>(act: () => T): T | undefined {
  try {
    return act();
  } catch {
    return undefined;
  }
}

/** Whether these kinds are still to be told to a session, which is kept as told from now on. */
export type TellOnce = (kinds: readonly string[], session: string | undefined) => boolean;

/** What the marker holds: the sessions told of these kinds by this build. */
const ToldSchema = z.object({ about: z.string(), sessions: z.array(z.string()) });

/** Tell each session once over a marker, which starts afresh for another build or set of kinds. */
export function tellOnceOver({ build, read, write }: Marker): TellOnce {
  return (kinds, session) => {
    const about = [attempt(build), ...kinds].join(' ');
    const kept = attempt(() => ToldSchema.parse(JSON.parse(read() ?? '')));
    const sessions = kept?.about === about ? kept.sessions : [];
    if (session === undefined || sessions.includes(session)) {
      return session === undefined;
    }
    attempt(() => {
      write(JSON.stringify({ about, sessions: [...sessions, session] }));
    });
    return true;
  };
}

/** The marker, from the top of the checkout: beside the guard's own log, in a folder that git ignores. */
const MARKER = '.claude/logs/guard-unjudged-kinds.json';

/** Whether the marker may be read and written: nothing is there, or a regular file under 1 MB. */
function isMarkerOrAbsent(path: string): boolean {
  const found = lstatSync(path, { throwIfNoEntry: false });
  return found === undefined || (found.isFile() && found.size < 1_000_000);
}

/**
 * Tell each session once for each build of this module, with the marker in the checkout on disk. Where
 * something else stands in the marker's place, it is left alone and every session is told each time.
 */
export function diskTellOnce(checkout: string): TellOnce {
  const path = join(checkout, MARKER);
  const tellOnce = tellOnceOver({
    build: () => statSync(fileURLToPath(import.meta.url)).mtimeMs,
    read: () => readFileSync(path, 'utf8'),
    write: (text) => {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, text);
    },
  });
  return (kinds, session) =>
    attempt(() => isMarkerOrAbsent(path)) !== true || tellOnce(kinds, session);
}

/** What a request tells of the policy it is judged by. */
interface Request {
  /** The hook's input, which names the session. */
  readonly hookInput: unknown;
  /** The entries given with the request; where there are any, the policy file is not read. */
  readonly bashPatterns: unknown;
  readonly getSnapshot: () => Promise<{ readonly unjudgedKinds: readonly string[] }>;
  readonly tellOnce: TellOnce;
}

/** A decision; a pass carries the note on the kinds that this build does not know, where they are still to be told. */
export async function notingUnjudgedKinds(
  decision: PolicyDecision,
  { hookInput, bashPatterns, getSnapshot, tellOnce }: Request,
  checkout: string,
): Promise<PolicyDecision> {
  if (decision.kind !== 'allow' || bashPatterns !== undefined) {
    return decision;
  }
  const { unjudgedKinds } = await getSnapshot();
  const session = SessionSchema.safeParse(hookInput).data?.session_id;
  if (unjudgedKinds.length === 0 || !tellOnce(unjudgedKinds, session)) {
    return decision;
  }
  const note = unjudgedKindsNote(unjudgedKinds, checkout);
  return { ...decision, note: decision.note === undefined ? note : `${decision.note} ${note}` };
}
