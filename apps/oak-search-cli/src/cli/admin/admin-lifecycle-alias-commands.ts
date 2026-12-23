/**
 * CLI commands for alias and metadata lifecycle operations (ADR-130).
 *
 * Provides promote, rollback, and validate-aliases commands that
 * delegate to the SDK lifecycle service. These commands only manage
 * aliases and metadata — they do not perform ingestion.
 *
 * Resource ownership pattern:
 * - ES client: created by handler, cleaned up by `withEsClient`
 *
 * @see ADR-130 Blue/green index lifecycle
 * @see ADR-133 CLI Resource Lifecycle Management
 */

import type { Command } from 'commander';
import { InvalidArgumentError } from 'commander';
import { withLifecycleLease } from '@oaknational/oak-search-sdk/admin';
import {
  createEsClient,
  withEsClient,
  withLoadedCliEnv,
  printSuccess,
  printError,
  printJson,
  printHeader,
  type CliSdkEnv,
  type SearchCliEnvLoader,
} from '../shared/index.js';
import { buildAliasLifecycleService } from './shared/build-lifecycle-service.js';
import { ingestLogger } from '../../lib/logger.js';

function parseVersionOption(rawOpts: unknown): string {
  if (!rawOpts || typeof rawOpts !== 'object' || !('targetVersion' in rawOpts)) {
    throw new InvalidArgumentError('Missing required --target-version option.');
  }
  const candidate = rawOpts.targetVersion;
  if (typeof candidate !== 'string' || candidate.length === 0) {
    throw new InvalidArgumentError('--target-version must be a non-empty string.');
  }
  return candidate;
}

/**
 * Register the `admin promote` subcommand.
 *
 * Promotes a previously staged version by swapping aliases,
 * writing metadata, and cleaning up old index generations. The
 * clean-up keeps the promoted version, the one it replaced and the two
 * newest, and deletes the rest. Refuses text that is not one exact version
 * and the version that is already live.
 *
 * @param parent - The parent Commander command to register under
 * @param cliEnv - Validated CLI environment values
 */
export function registerPromoteCmd(parent: Command, cliEnvLoader: SearchCliEnvLoader): void {
  parent
    .command('promote')
    .description(
      'Switch the target to a staged version, then delete older versions; on primary, the default, this changes live search. Run "pnpm install" and "pnpm build" at the repository root first. Not for the sandbox: it overwrites the metadata record that primary uses',
    )
    .requiredOption(
      '--target-version <version>',
      'Version to promote: one exact, full version (vYYYY-MM-DD-HHmmss), from the stage output; the version already live is refused',
    )
    .action(
      withLoadedCliEnv(cliEnvLoader, async (cliEnv: CliSdkEnv, rawOpts: unknown) => {
        const version = parseVersionOption(rawOpts);
        const esClient = createEsClient(cliEnv);
        await withEsClient(
          esClient,
          async () => {
            const service = buildAliasLifecycleService(
              esClient,
              cliEnv.SEARCH_INDEX_TARGET,
              ingestLogger,
            );
            const result = await withLifecycleLease(esClient, cliEnv.SEARCH_INDEX_TARGET, () =>
              service.promote(version),
            );
            if (!result.ok) {
              ingestLogger.error(`${result.error.type}: ${result.error.message}`, result.error);
              printError(`${result.error.type}: ${result.error.message}`);
              process.exitCode = 1;
              return;
            }
            printSuccess(`Promoted version ${result.value.version}`);
            printJson(result.value);
          },
          {
            logger: ingestLogger,
            printError,
            setExitCode: (c: number) => {
              process.exitCode = c;
            },
          },
        );
      }),
    );
}

/**
 * Register the `admin rollback` subcommand.
 *
 * Rolls back to the previous index version recorded in metadata, and
 * swaps the two versions in the record, so a second run switches forward
 * again. The synonym set is not restored.
 *
 * @param parent - The parent Commander command to register under
 * @param cliEnv - Validated CLI environment values
 */
export function registerRollbackCmd(parent: Command, cliEnvLoader: SearchCliEnvLoader): void {
  parent
    .command('rollback')
    .description(
      'Switch the target back to the previous version; on primary, the default, this changes live search. A second run switches forward again. Synonyms are not restored. Not for the sandbox: it overwrites the metadata record that primary uses',
    )
    .action(
      withLoadedCliEnv(cliEnvLoader, async (cliEnv: CliSdkEnv) => {
        const esClient = createEsClient(cliEnv);
        await withEsClient(
          esClient,
          async () => {
            const service = buildAliasLifecycleService(
              esClient,
              cliEnv.SEARCH_INDEX_TARGET,
              ingestLogger,
            );
            const result = await withLifecycleLease(esClient, cliEnv.SEARCH_INDEX_TARGET, () =>
              service.rollback(),
            );
            if (!result.ok) {
              ingestLogger.error(`${result.error.type}: ${result.error.message}`, result.error);
              printError(`${result.error.type}: ${result.error.message}`);
              process.exitCode = 1;
              return;
            }
            printSuccess(
              `Rolled back from ${result.value.rolledBackFromVersion} ` +
                `to ${result.value.rolledBackToVersion}`,
            );
            printJson(result.value);
          },
          {
            logger: ingestLogger,
            printError,
            setExitCode: (c: number) => {
              process.exitCode = c;
            },
          },
        );
      }),
    );
}

/**
 * Register the `admin validate-aliases` subcommand.
 *
 * Checks health of all curriculum aliases and prints results.
 *
 * @param parent - The parent Commander command to register under
 * @param cliEnv - Validated CLI environment values
 */
export function registerValidateAliasesCmd(
  parent: Command,
  cliEnvLoader: SearchCliEnvLoader,
): void {
  parent
    .command('validate-aliases')
    .description('Validate health of all curriculum aliases')
    .action(
      withLoadedCliEnv(cliEnvLoader, async (cliEnv: CliSdkEnv) => {
        const esClient = createEsClient(cliEnv);
        await withEsClient(
          esClient,
          async () => {
            const service = buildAliasLifecycleService(
              esClient,
              cliEnv.SEARCH_INDEX_TARGET,
              ingestLogger,
            );
            const result = await service.validateAliases();
            if (!result.ok) {
              ingestLogger.error(`${result.error.type}: ${result.error.message}`, result.error);
              printError(`${result.error.type}: ${result.error.message}`);
              process.exitCode = 1;
              return;
            }
            printHeader('Alias Health');
            printJson(result.value.entries);
            if (result.value.allHealthy) {
              printSuccess('All aliases are healthy.');
            } else {
              printError('Some aliases are unhealthy.');
              process.exitCode = 1;
            }
          },
          {
            logger: ingestLogger,
            printError,
            setExitCode: (c: number) => {
              process.exitCode = c;
            },
          },
        );
      }),
    );
}
