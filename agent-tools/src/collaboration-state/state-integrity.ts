import { join } from 'node:path';

import { isLegacyActiveClaimsText } from './active-claims-legacy-migration.js';
import {
  createCollaborationJsonSchemaValidator,
  type CollaborationJsonSchemaValidator,
} from './collaboration-json-validation.js';
import { jsonSurfaces, readSurfaceText, type JsonSurface } from './state-integrity-surfaces.js';
import { checkCollaborationSurfaceContract, isContractSchemaId } from './surface-contract.js';

interface CollaborationStateIntegrityFinding {
  readonly path: string;
  readonly message: string;
}

export interface CollaborationStateIntegrityReport {
  readonly checkedCount: number;
  readonly findings: readonly CollaborationStateIntegrityFinding[];
}

export async function validateCollaborationStateIntegrity(input: {
  readonly repoRoot: string;
  /** The ADR-197 coordination home the machine-local surfaces live at. */
  readonly coordinationHome: string;
}): Promise<CollaborationStateIntegrityReport> {
  const surfaces = await jsonSurfaces(input.repoRoot, input.coordinationHome);
  const validator = await createCollaborationJsonSchemaValidator();
  const findings = (
    await Promise.all(
      surfaces.map((surface) => validateJsonSurface(input.repoRoot, validator, surface)),
    )
  ).flat();

  return {
    checkedCount: surfaces.length,
    findings,
  };
}

export function formatCollaborationStateIntegrityReport(
  report: CollaborationStateIntegrityReport,
): string {
  if (report.findings.length === 0) {
    return `collaboration-state validate: OK (${report.checkedCount} JSON file(s) checked)\n`;
  }

  return [
    `collaboration-state validate: ${report.findings.length} invalid JSON file(s) found:`,
    '',
    ...report.findings.map((finding) => `- ${finding.path}: ${finding.message}`),
    '',
  ].join('\n');
}

async function validateJsonSurface(
  repoRoot: string,
  validator: CollaborationJsonSchemaValidator,
  surface: JsonSurface,
): Promise<readonly CollaborationStateIntegrityFinding[]> {
  // Findings for surfaces rooted away from the invoking checkout print
  // their absolute path: an operator in a worktree must be pointed at the
  // coordination home's file, not a repo-relative name that resolves to
  // the local decoy.
  const findingPath = surface.root === repoRoot ? surface.path : join(surface.root, surface.path);
  const text = await readSurfaceText(surface);
  if (text === undefined) {
    // Optional-when-absent surface not present in this checkout — the clean state.
    return [];
  }

  try {
    JSON.parse(text);
  } catch (error) {
    return [finding(findingPath, jsonError(error))];
  }

  const contract = contractFindings(surface, findingPath, text);
  if (contract.length > 0) {
    return contract;
  }

  const validated = validator.validateText(surface.schemaId, text);
  if (validated.ok) {
    return [];
  }
  return [finding(findingPath, errorMessage(validated.error))];
}

/**
 * The runtime-contract half of a surface check. A legacy flat-queue
 * active-claims file is pending-migration, not corrupt: the runtime
 * migrates it once on first contact, and the schema's version enum
 * deliberately validates the legacy shape in non-runtime flows — only the
 * RUNTIME contract pin (exact current version) is suspended for it; Ajv
 * still runs after this check, so genuine corruption stays loud.
 */
function contractFindings(
  surface: JsonSurface,
  findingPath: string,
  text: string,
): readonly CollaborationStateIntegrityFinding[] {
  if (!isContractSchemaId(surface.schemaId)) {
    return [];
  }
  if (surface.schemaId === 'active-claims.schema.json' && isLegacyActiveClaimsText(text)) {
    return [];
  }
  const checked = checkCollaborationSurfaceContract({
    schemaId: surface.schemaId,
    path: findingPath,
    text,
  });
  if (checked.ok) {
    return [];
  }
  // Byte-parity with the deleted seam's catch: the original parser
  // error's message, whichever failure kind carried it.
  return [finding(findingPath, checked.error.causeError.message)];
}

function finding(path: string, message: string): CollaborationStateIntegrityFinding {
  return { path, message };
}

function jsonError(error: unknown): string {
  return `malformed JSON: ${errorMessage(error)}`;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
