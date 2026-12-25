import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { z } from 'zod';

import type { PolicyDecision } from './evaluate.js';
import { BLOCKED_PATTERN_MATCH_KINDS } from './types.js';

/**
 * What a guard says when its checkout's policy is newer than its build: the
 * kinds of entry that this build does not know, told once for each build and
 * set of kinds. It never refuses a command and never fails.
 *
 * @packageDocumentation
 */

const EntriesSchema = z.object({
  hooks: z.object({ preToolUse: z.object({ blocked_patterns: z.array(z.unknown()) }) }),
});
const KindSchema = z.object({ match: z.string() });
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
    `policy: it does not judge entries of the kind ${kinds.join(', ')}, and judges every other. ` +
    'To end this, run `pnpm agent-tools:build` at the top of that checkout; where others share it, ' +
    'tell your coordinator instead. This is said once.'
  );
}

/** Where the guard keeps what it told last. */
interface Marker {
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

/** Whether these kinds are still to be told for this build, kept in the marker as told from now on. */
export type TellOnce = (kinds: readonly string[]) => boolean;

/** Tell once over a marker; where it cannot be kept, the kinds are told again. */
export function tellOnceOver(build: string, marker: Marker): TellOnce {
  return (kinds) => {
    const told = JSON.stringify([build, ...kinds]);
    if (attempt(marker.read) === told) {
      return false;
    }
    attempt(() => {
      marker.write(told);
    });
    return true;
  };
}

/** The marker, from the top of the checkout: beside the guard's own log, in a folder that git ignores. */
const MARKER = '.claude/logs/guard-unjudged-kinds.json';

/** Tell once for each build of this module, with the marker in the checkout on disk. */
export function diskTellOnce(checkout: string): TellOnce {
  const path = join(checkout, MARKER);
  return (kinds) => {
    const build = attempt(() => String(statSync(fileURLToPath(import.meta.url)).mtimeMs)) ?? '';
    return tellOnceOver(build, {
      read: () => readFileSync(path, 'utf8'),
      write: (text) => {
        mkdirSync(dirname(path), { recursive: true });
        writeFileSync(path, text);
      },
    })(kinds);
  };
}

/** What a request tells of the policy it is judged by. */
interface Request {
  /** The entries given with the request; where there are any, the policy file is not read. */
  readonly bashPatterns: unknown;
  readonly getSnapshot: () => Promise<{ readonly unjudgedKinds: readonly string[] }>;
  readonly tellOnce: TellOnce;
}

/** A decision; a pass carries the note on the kinds that this build does not know, where they are still to be told. */
export async function notingUnjudgedKinds(
  decision: PolicyDecision,
  { bashPatterns, getSnapshot, tellOnce }: Request,
  checkout: string,
): Promise<PolicyDecision> {
  if (decision.kind !== 'allow' || bashPatterns !== undefined) {
    return decision;
  }
  const { unjudgedKinds } = await getSnapshot();
  if (unjudgedKinds.length === 0 || !tellOnce(unjudgedKinds)) {
    return decision;
  }
  const note = unjudgedKindsNote(unjudgedKinds, checkout);
  return { ...decision, note: decision.note === undefined ? note : `${decision.note} ${note}` };
}
