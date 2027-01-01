/**
 * The levels of plan that a new one can be started at, by the word that an author types.
 *
 * @packageDocumentation
 */

/** One level of plan. */
export interface Level {
  /** Its class, such as `WorkPlan`. */
  readonly type: string;
  /** The state in which a plan of it starts, where it has states. */
  readonly state?: string;
  /** What the plan above it is, in words. A vision has none above it. */
  readonly above?: string;
}

/** Each level by its word, from the top down. */
export const LEVELS: ReadonlyMap<string, Level> = new Map([
  ['vision', { type: 'Vision' }],
  ['initiative', { type: 'Initiative', state: 'active', above: 'vision' }],
  ['strategic-plan', { type: 'StrategicPlan', state: 'sketch', above: 'initiative' }],
  ['delivery-plan', { type: 'DeliveryPlan', state: 'named', above: 'strategic plan' }],
  ['work-plan', { type: 'WorkPlan', state: 'open', above: 'delivery plan' }],
  ['job-card', { type: 'JobCard', above: 'work plan' }],
]);
