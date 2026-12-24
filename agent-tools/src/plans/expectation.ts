/**
 * What a case says of itself, in its `case.json`.
 *
 * @packageDocumentation
 */

import { typeSafeKeys } from '@oaknational/type-helpers';
import { z } from 'zod';

/** How grave a broken rule is. */
export const SeveritySchema = z.enum(['error', 'warning']);

/** A time that rules and queries are given, with its zone. */
export const TimeSchema = z.iso.datetime({ offset: true });

/** The rules that plans break, each with its severity and every place. */
export const BreaksSchema = z
  .record(
    z.string().min(1),
    z.strictObject({
      severity: SeveritySchema,
      places: z.array(z.string().min(1)).min(1),
    }),
  )
  .refine((breaks) => typeSafeKeys(breaks).length > 0, {
    message: 'names no rule. Write "passes": true for a case that breaks none',
  });

/** `case.json`: what a case breaks, or that it breaks nothing. */
export const ExpectationSchema = z
  .strictObject({
    /** The rows of the constraint record that the case proves, by number. */
    rows: z.array(z.int().positive()),
    breaks: BreaksSchema.optional(),
    passes: z.literal(true).optional(),
    /** The time that the rules are given, with its zone. */
    now: TimeSchema.optional(),
    /** Plans of the base set that the case leaves out, as `<repository>/<path>`. */
    without: z.array(z.string().min(1)).optional(),
    /** Repositories that hold no plan. */
    repositories: z.array(z.string()).optional(),
  })
  .refine(({ breaks, passes }) => (breaks === undefined) !== (passes === undefined), {
    message: 'a case holds either "breaks" or "passes": true, and not both',
  });

/** What a case says of itself. */
export type Expectation = z.output<typeof ExpectationSchema>;
