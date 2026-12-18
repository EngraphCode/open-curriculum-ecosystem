/**
 * What the folder of a package of the Capability Foundations is, read from its
 * name and from the list of layers.
 *
 * @remarks
 * The validator of the foundations reads the list by the same rules, and so
 * does the root dependency-cruiser configuration: a JSON array of one or more
 * distinct names, each lower-case letters, digits and hyphens opening with a
 * letter, and neither `test-support` nor `proofs`. They are stated again here
 * because this plugin cannot import the validator: the validator's workspace
 * lists this plugin.
 */
import { z } from 'zod';

const TOP_LAYER_PACKAGE = '@oaknational/foundations';

/** Where the list of layers is, from the repository's root. */
export const LAYERS_FILE = 'packages/foundations/layers.json';

/** What the list must be, said wherever it cannot be read. */
export const LAYERS_CURE =
  'Correct it: a JSON list of one or more distinct layer names, from the bottom up.';

const NO_LAYER = ['test-support', 'proofs'] as const;

/** The same names, as any name is asked of them. */
const NO_LAYER_NAMES: ReadonlySet<string> = new Set(NO_LAYER);

/** The folder of one package of the foundations. */
export interface FoundationsFolder {
  /** A layer's name, `test-support` or `proofs`. */
  readonly name: string;
  readonly kind: 'layer' | (typeof NO_LAYER)[number];
  /** Whether it is the last layer of the list, where the public faces are. */
  readonly isTop: boolean;
  readonly packageName: string;
}

export type FoundationsFolderAnswer =
  | { readonly ok: true; readonly folder: FoundationsFolder }
  | { readonly ok: false; readonly reason: string };

const layersSchema = z
  .array(
    z
      .string()
      .regex(/^[a-z][a-z0-9-]*$/u, 'a layer is lower-case letters, digits and hyphens')
      .refine((name) => !NO_LAYER_NAMES.has(name), 'it is a package and no layer'),
  )
  .nonempty('it names no layer')
  .refine((names) => new Set(names).size === names.length, 'a layer is there twice');

type LayersAnswer =
  | { readonly ok: true; readonly names: readonly string[] }
  | { readonly ok: false; readonly reason: string };

function readLayers(text: string): LayersAnswer {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return { ok: false, reason: `${LAYERS_FILE} is not JSON. ${LAYERS_CURE}` };
  }
  const layers = layersSchema.safeParse(value);
  return layers.success
    ? { ok: true, names: layers.data }
    : {
        ok: false,
        reason: `${LAYERS_FILE} cannot be read. ${z.prettifyError(layers.error)} ${LAYERS_CURE}`,
      };
}

/**
 * Says what a folder directly inside the foundations' own is.
 *
 * @param name - The folder's name.
 * @param layersText - The text of the list of layers, from the bottom up.
 * @returns The folder, or why it is none of the foundations'.
 */
export function foundationsFolder(name: string, layersText: string): FoundationsFolderAnswer {
  const layers = readLayers(layersText);
  if (!layers.ok) {
    return layers;
  }
  const kind = layers.names.includes(name) ? 'layer' : NO_LAYER.find((other) => other === name);
  if (kind === undefined) {
    return {
      ok: false,
      reason:
        `"${name}" is no package of the Capability Foundations: no layer of ${LAYERS_FILE}, ` +
        'and neither of the packages beside the layers.',
    };
  }
  const isTop = name === layers.names.at(-1);
  const packageName = isTop ? TOP_LAYER_PACKAGE : `${TOP_LAYER_PACKAGE}-${name}`;
  return { ok: true, folder: { name, kind, isTop, packageName } };
}
