import { collect, ok, type Result } from '@oaknational/result';

import type { SkillToHash } from './manifest-writer.js';
import { loadProjection, pluginManifest, type LoadOptions, type LoadedSuite } from './plugin.js';
import { pluginSkillFiles, type PluginSkillFiles } from './plugin-skill.js';
import type { PluginSkill, ProjectedFile } from './project.js';
import type { SkillEvalsSeams } from './seams.js';

/**
 * The preparation of a run: a skill's declared evals and every skill the
 * plugin carries, read and projected before anything is written or paid for.
 *
 * @packageDocumentation
 */

/** A run made ready: the plugin's files, and the skills whose versions the manifest names. */
export interface Prepared {
  readonly loaded: LoadedSuite;
  readonly pluginFiles: readonly ProjectedFile[];
  /** The evaluated skill and the carried skills, each with the sibling references projected under it, as the manifest must name them. */
  readonly evaluated: SkillToHash;
  readonly carried: readonly SkillToHash[];
}

/** One skill with its files in the plugin. */
interface ProjectedSkill {
  readonly skill: PluginSkill;
  readonly projected: PluginSkillFiles;
}

/** A skill's files in the plugin, kept with the skill they belong to. */
function projectSkill(
  repoRoot: string,
  skill: PluginSkill,
  seams: SkillEvalsSeams,
): Result<ProjectedSkill, Error> {
  const projected = pluginSkillFiles(repoRoot, skill, seams);
  return projected.ok ? ok({ skill, projected: projected.value }) : projected;
}

/** What the manifest hashes for one projected skill. */
function toHash(each: ProjectedSkill): SkillToHash {
  return { skill: each.skill, sharedReferences: each.projected.sharedReferences };
}

/** The projection and every skill the plugin carries, or the first refusal. */
export function prepare(options: LoadOptions, seams: SkillEvalsSeams): Result<Prepared, Error> {
  const loaded = loadProjection(options, seams);
  if (!loaded.ok) {
    return loaded;
  }
  const { skill, carried } = loaded.value.projection;
  const evaluated = projectSkill(options.repoRoot, skill, seams);
  if (!evaluated.ok) {
    return evaluated;
  }
  const carriedProjected = collect(
    carried.map((each) => projectSkill(options.repoRoot, each, seams)),
  );
  if (!carriedProjected.ok) {
    return carriedProjected;
  }
  const pluginFiles = [
    pluginManifest(skill.hostSkill),
    ...evaluated.value.projected.files,
    ...carriedProjected.value.flatMap((each) => each.projected.files),
    ...loaded.value.files,
  ];
  return ok({
    loaded: loaded.value,
    pluginFiles,
    evaluated: toHash(evaluated.value),
    carried: carriedProjected.value.map(toHash),
  });
}
