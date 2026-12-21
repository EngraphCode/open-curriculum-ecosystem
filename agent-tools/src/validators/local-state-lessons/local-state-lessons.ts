/*
 * The local-state-lessons register: lessons extracted from git-ignored local
 * state, held in one temporary data file until a separate process integrates
 * each into a permanent home. The shape is the JSON Schema beside this file;
 * it is validated with the collaboration-state Ajv construction (same
 * library, same formats). This module adds only what JSON Schema cannot
 * express: unique ids, distinct locators for a recurrence, and the privacy
 * refusals over every string value.
 */
import { typeSafeEntries } from '@oaknational/type-helpers';

import { createCollaborationAjv } from '../../collaboration-state/collaboration-json-validation.js';
import { isJsonObject } from '../../core/json.js';
import schema from './local-state-lessons.schema.json';

/** The data file's home, relative to the repository root. */
export const LESSONS_PATH = '.agent/memory/operational/local-state-lessons.json';

/** The fields the cross-field checks read; the schema guarantees the rest. */
interface Lesson {
  readonly id: string;
  readonly basis: string;
  readonly evidence: readonly { readonly locator: string }[];
}

const validateShape = createCollaborationAjv().compile<readonly Lesson[]>(schema);

// An address needs only a local character, the at sign and a dotted domain.
const EMAIL = /[\w.%+-]@[\w-]+\.\w/;
// Built from parts so that this source holds no such address itself.
const CLAUDE_ADDRESS = new RegExp(['claude', 'ai'].join('\\.'), 'i');

/**
 * Validate the data file's text; `undefined` means the file is absent.
 * Returns one finding per problem, and none when the file is valid.
 */
export function validateLocalStateLessons(text: string | undefined): readonly string[] {
  if (text === undefined) {
    return ['the file is absent'];
  }
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch (error: unknown) {
    return [`invalid JSON: ${error instanceof Error ? error.message : String(error)}`];
  }
  if (!validateShape(value)) {
    return (validateShape.errors ?? []).map(
      (error) => `schema: ${error.instancePath || '/'} ${error.message ?? 'invalid'}`,
    );
  }
  return [...crossFieldFindings(value), ...privacyFindings(value, '')];
}

function crossFieldFindings(lessons: readonly Lesson[]): string[] {
  const findings: string[] = [];
  const seen = new Set<string>();
  for (const lesson of lessons) {
    if (seen.has(lesson.id)) {
      findings.push(`${lesson.id}: duplicate id`);
    }
    seen.add(lesson.id);
    const locators = new Set(lesson.evidence.map((item) => item.locator));
    if (lesson.basis === 'recurrence' && locators.size < 2) {
      findings.push(`${lesson.id}: a recurrence needs at least two distinct locators`);
    }
  }
  return findings;
}

function privacyFindings(value: unknown, path: string): string[] {
  if (typeof value === 'string') {
    return [
      ...(EMAIL.test(value) ? [`${path}: holds an email address`] : []),
      ...(CLAUDE_ADDRESS.test(value) ? [`${path}: holds a claude address`] : []),
    ];
  }
  if (Array.isArray(value)) {
    return value.flatMap((child: unknown, index) => privacyFindings(child, `${path}/${index}`));
  }
  if (isJsonObject(value)) {
    return typeSafeEntries(value).flatMap(([key, child]) =>
      privacyFindings(child, `${path}/${key}`),
    );
  }
  return [];
}
