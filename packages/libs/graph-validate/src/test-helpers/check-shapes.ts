import { check, type CheckInput } from '../check.js';

/** Check a graph against shapes alone. */
export function checkShapes(input: Pick<CheckInput, 'data' | 'shapes'>): ReturnType<typeof check> {
  return check({ ...input, ruleQueries: [], values: {} });
}
