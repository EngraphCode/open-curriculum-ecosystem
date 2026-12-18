/**
 * The lists of layers that every reader of `packages/foundations/layers.json`
 * is held to, each with the one answer all of them give it.
 *
 * @remarks
 * Three readers of the list exist: this plugin's (`foundations-folder.ts`), the
 * foundations validator's (`parseLayers` in `agent-tools`) and the root
 * dependency-cruiser configuration's. The validator's workspace lists this
 * plugin, so the plugin cannot import the validator's reader, and a root
 * configuration cannot rest on a build; so each keeps its own reader, and each
 * reader's tests read this one table, which holds the three to one answer.
 */

/** What every reader answers for a list: its layers, or which of the two refusals. */
export type FoundationsLayerListAnswer = 'read' | 'not-json' | 'not-a-list';

/** One list of layers, as text, and the answer every reader gives it. */
export interface FoundationsLayerListCase {
  readonly text: string;
  readonly answer: FoundationsLayerListAnswer;
}

/** Every list of the table, lawful and refused. */
export const FOUNDATIONS_LAYER_LISTS: readonly FoundationsLayerListCase[] = [
  { text: '["parts", "steps", "structures", "top"]', answer: 'read' },
  { text: '["alone"]', answer: 'read' },
  { text: '["constructor", "top"]', answer: 'read' },
  { text: '["a-2", "top"]', answer: 'read' },
  { text: '[', answer: 'not-json' },
  { text: '["parts"', answer: 'not-json' },
  { text: '{}', answer: 'not-a-list' },
  { text: '{ "parts": 1 }', answer: 'not-a-list' },
  { text: '"parts"', answer: 'not-a-list' },
  { text: '[]', answer: 'not-a-list' },
  { text: '["parts", 1]', answer: 'not-a-list' },
  { text: '["parts", "Upper"]', answer: 'not-a-list' },
  { text: '["parts", "a/b"]', answer: 'not-a-list' },
  { text: '["parts", "a.*"]', answer: 'not-a-list' },
  { text: '["parts", "1a"]', answer: 'not-a-list' },
  { text: '["parts", "-a"]', answer: 'not-a-list' },
  { text: '["parts", ""]', answer: 'not-a-list' },
  { text: '["parts", "steps", "parts"]', answer: 'not-a-list' },
  { text: '["parts", "test-support"]', answer: 'not-a-list' },
  { text: '["parts", "proofs"]', answer: 'not-a-list' },
];
