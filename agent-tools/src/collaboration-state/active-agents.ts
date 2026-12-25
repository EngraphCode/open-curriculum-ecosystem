import { claimReport, liveClaimIdentities } from './claim-reports.js';
import {
  formatAgent,
  formatRoutingKey,
  routingKeyFor,
  sameAgentRoutingKey,
  sameIdentity,
  type AgentRoutingKey,
} from './active-agent-routing.js';
import {
  type ClosedClaimsArchive,
  type CollaborationAgentId,
  type CollaborationRegistry,
} from './types.js';

interface ActiveClaimSummary {
  readonly claim_id: string;
  readonly thread: string;
  readonly freshness_status: 'fresh' | 'stale';
  readonly fresh_until: string;
  readonly intent: string;
}

export interface ActiveAgentReport {
  readonly routing_key: AgentRoutingKey;
  readonly visibility_status: 'active' | 'stale' | 'inactive' | 'uncertain';
  readonly collision_status: 'clear' | 'collision';
  readonly identities: readonly CollaborationAgentId[];
  readonly claims: readonly ActiveClaimSummary[];
  readonly closed_claims: readonly ClosedClaimSummary[];
}

interface ClosedClaimSummary {
  readonly claim_id: string;
  readonly thread: string;
  readonly closure_kind: 'explicit' | 'stale' | 'owner_forced' | 'unknown';
  readonly closed_at?: string;
}

export function activeAgentReports(
  registry: CollaborationRegistry,
  nowIso: string,
  closedArchive?: ClosedClaimsArchive,
): readonly ActiveAgentReport[] {
  const groups = new Map<string, MutableActiveAgentReport>();
  addClaimGroups(groups, registry, nowIso);
  addClosedClaimGroups(groups, closedArchive);
  return sortedReports(groups);
}

function addClaimGroups(
  groups: Map<string, MutableActiveAgentReport>,
  registry: CollaborationRegistry,
  nowIso: string,
): void {
  for (const claim of registry.claims) {
    const report = claimReport(claim, nowIso);
    const group = reportGroup(groups, claim.agent_id);
    addIdentity(group, claim.agent_id);
    group.claims.push({
      claim_id: claim.claim_id,
      thread: claim.thread,
      freshness_status: report.freshness_status,
      fresh_until: report.fresh_until,
      intent: claim.intent,
    });
  }
}

function addClosedClaimGroups(
  groups: Map<string, MutableActiveAgentReport>,
  closedArchive: ClosedClaimsArchive | undefined,
): void {
  for (const claim of closedArchive?.claims ?? []) {
    const group = reportGroup(groups, claim.agent_id);
    addIdentity(group, claim.agent_id);
    group.closed_claims.push({
      claim_id: claim.claim_id,
      thread: claim.thread,
      closure_kind: claim.closure?.kind ?? 'unknown',
      ...(claim.closure?.closed_at === undefined ? {} : { closed_at: claim.closure.closed_at }),
    });
  }
}

function sortedReports(
  groups: Map<string, MutableActiveAgentReport>,
): readonly ActiveAgentReport[] {
  return Array.from(groups.values())
    .map((group) => ({
      ...group,
      collision_status: collisionStatus(group),
      visibility_status: visibilityStatus(group),
      claims: group.claims.toSorted((left, right) => left.claim_id.localeCompare(right.claim_id)),
      closed_claims: group.closed_claims.toSorted((left, right) =>
        left.claim_id.localeCompare(right.claim_id),
      ),
    }))
    .toSorted((left, right) =>
      formatRoutingKey(left.routing_key).localeCompare(formatRoutingKey(right.routing_key)),
    );
}

function collisionStatus(group: MutableActiveAgentReport): 'clear' | 'collision' {
  return group.identities.length > 1 ? 'collision' : 'clear';
}

function visibilityStatus(
  group: MutableActiveAgentReport,
): 'active' | 'stale' | 'inactive' | 'uncertain' {
  if (collisionStatus(group) === 'collision') {
    return 'uncertain';
  }
  if (group.claims.some((claim) => claim.freshness_status === 'fresh')) {
    return 'active';
  }
  if (group.claims.some((claim) => claim.freshness_status === 'stale')) {
    return 'stale';
  }
  return 'inactive';
}

export function assertNoLiveIdentityRoutingCollision(input: {
  readonly registry: CollaborationRegistry;
  readonly nowIso: string;
  readonly agentId: CollaborationAgentId;
  readonly surface: string;
}): void {
  for (const identity of liveClaimIdentities(input.registry.claims, input.nowIso)) {
    if (!sameAgentRoutingKey(identity, input.agentId)) {
      continue;
    }
    if (!sameIdentity(identity, input.agentId)) {
      throw new Error(
        `${input.surface} identity route ${formatRoutingKey(routingKeyFor(input.agentId))} ` +
          `collides with live identity ${formatAgent(identity)}`,
      );
    }
  }
}

function reportGroup(
  groups: Map<string, MutableActiveAgentReport>,
  agentId: CollaborationAgentId,
): MutableActiveAgentReport {
  const routingKey = routingKeyFor(agentId);
  const key = formatRoutingKey(routingKey);
  const existing = groups.get(key);
  if (existing !== undefined) {
    return existing;
  }

  const next: MutableActiveAgentReport = {
    routing_key: routingKey,
    identities: [],
    claims: [],
    closed_claims: [],
  };
  groups.set(key, next);
  return next;
}

function addIdentity(group: MutableActiveAgentReport, agentId: CollaborationAgentId): void {
  if (group.identities.some((identity) => sameIdentity(identity, agentId))) {
    return;
  }

  group.identities.push(agentId);
}

interface MutableActiveAgentReport {
  readonly routing_key: AgentRoutingKey;
  readonly identities: CollaborationAgentId[];
  readonly claims: ActiveClaimSummary[];
  readonly closed_claims: ClosedClaimSummary[];
}
