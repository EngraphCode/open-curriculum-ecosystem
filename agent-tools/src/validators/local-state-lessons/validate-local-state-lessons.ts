#!/usr/bin/env node
/*
 * Validate the local-state-lessons data file from the repository root. The
 * file lives under `.agent/`, which turbo's test cache inputs exclude, so it
 * is checked by this command rather than by a test.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { LESSONS_PATH, validateLocalStateLessons } from './local-state-lessons.js';

const file = join(process.cwd(), LESSONS_PATH);
const findings = validateLocalStateLessons(
  existsSync(file) ? readFileSync(file, 'utf8') : undefined,
);

if (findings.length > 0) {
  const lines = findings.map((finding) => `${LESSONS_PATH}: ${finding}\n`);
  process.stderr.write(lines.join(''));
  process.exitCode = 1;
} else {
  process.stdout.write(`${LESSONS_PATH}: valid\n`);
}
