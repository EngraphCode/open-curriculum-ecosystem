import { describe, expect, it } from 'vitest';

import { checkDeliveryPlan, checkWorkPlan, workPlanPath } from './plan-link.js';
import { DELIVERY_PATH, plan, WORK_FOLDER } from './test-helpers.js';

const delivery = plan('DeliveryPlan', 'd', 'w');
const work = plan('WorkPlan', 'w', 'd');

describe('whether a work plan belongs to the delivery plan in hand', () => {
  it('stands in the folder beside that of the delivery plan', () => {
    expect(workPlanPath(DELIVERY_PATH, 'bake-1-01.ttl')).toBe(`${WORK_FOLDER}/bake-1-01.ttl`);
  });

  it('belongs where the two name each other', () => {
    expect(checkWorkPlan({ delivery, work }).ok).toBe(true);
  });

  it.each([
    ['there is no such file', { delivery, work: undefined }],
    ['it holds no p:WorkPlan', { delivery, work: plan('DeliveryPlan', 'w', 'd') }],
    ['not Turtle', { delivery, work: 'Bake.' }],
    ['does not serve the delivery plan', { delivery, work: plan('WorkPlan', 'w', 'other') }],
    ['does not name that work plan', { delivery: plan('DeliveryPlan', 'd'), work }],
    ['the delivery plan in hand cannot be used', { delivery: undefined, work }],
  ])('does not belong where %s', (why, plans) => {
    const checked = checkWorkPlan(plans);
    expect(checked.ok ? '' : checked.error).toContain(why);
  });

  it('tells a delivery plan from another plan', () => {
    expect(checkDeliveryPlan(delivery).ok).toBe(true);
    expect(checkDeliveryPlan(work).ok).toBe(false);
  });
});
