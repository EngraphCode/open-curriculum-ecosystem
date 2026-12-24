/**
 * The statusline's marks for the Lead Coordinator and for a finished job.
 *
 * @remarks
 * The Lead Coordinator writes one small file by hand,
 * `.agent/state/collaboration/lead.txt` in the primary checkout, which git
 * ignores:
 *
 * ```text
 * lead: a1b2c3 2026-12-24T16:30:00Z
 * finished: d4e5f6 the new names of the roles
 * ```
 *
 * Each line names a session by the first six characters of its id, as the
 * statusline shows them beside its name. The file shows who the Lead is, and
 * never decides it. No mark goes out with time: the time in the file is for
 * its reader, and nothing here compares it with a clock.
 *
 * A line that is not exactly of one of these two forms, apart from spaces at
 * either end, shows nothing. With two correct `lead:` lines, neither session is
 * marked, since only one session is the Lead. This module reads nothing itself: see
 * `statusline-session-marks-io.ts`.
 *
 * @packageDocumentation
 */

import { BOLD, CYAN, GREEN, HORIZONTAL_SEPARATOR, RESET } from './statusline-ansi.js';
import { cutTo, widthOf } from './statusline-width.js';

/** What the file says of one session. */
export interface SessionMarks {
  readonly isLead: boolean;
  /** The job that the Lead Coordinator signed off, by name. */
  readonly finishedJob: string | undefined;
}

const LEAD_LINE = /^lead: (\S{6}) \d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;
const FINISHED_LINE = /^finished: (\S{6}) (\S.*)$/;

/** What could move the cursor, colour the terminal, break the line or turn its text round. */
const UNPRINTABLE = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u;

/**
 * Read what the file says of one session.
 *
 * @param content - The whole text of `lead.txt`.
 * @param ownPrefix - The first six characters of the session's own id.
 */
export function parseSessionMarks(content: string, ownPrefix: string): SessionMarks {
  const lines = content
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => !UNPRINTABLE.test(line));
  const leads = lines.flatMap((line) => LEAD_LINE.exec(line)?.[1] ?? []);
  const ownJobs = lines
    .map((line) => FINISHED_LINE.exec(line))
    .filter((match) => match?.[1] === ownPrefix);
  return {
    isLead: leads.length === 1 && leads[0] === ownPrefix,
    finishedJob: ownJobs.at(-1)?.[2],
  };
}

/**
 * The marks as one segment, or undefined when the session has none.
 *
 * @param marks - What the file says of the session.
 * @param room - The columns that the segment may take. The name of a job is cut
 *   short to fit; the words `Lead` and `finished:` never are.
 */
export function formatSessionMarks(
  marks: SessionMarks | undefined,
  room: number,
): string | undefined {
  if (marks === undefined) {
    return undefined;
  }
  const lead = marks.isLead ? `${CYAN}${BOLD}Lead${RESET}` : undefined;
  const roomBesideLead = marks.isLead ? room - widthOf('Lead · ') : room;
  const finished =
    marks.finishedJob === undefined ? undefined : formatFinished(marks.finishedJob, roomBesideLead);
  const present = [lead, finished].filter((mark) => mark !== undefined);
  return present.length === 0 ? undefined : present.join(HORIZONTAL_SEPARATOR);
}

function formatFinished(job: string, room: number): string {
  const label = 'finished: ';
  const jobRoom = room - widthOf(label);
  return `${GREEN}${label}${widthOf(job) <= jobRoom ? job : cutTo(job, jobRoom)}${RESET}`;
}
