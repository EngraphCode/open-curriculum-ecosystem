import { withResolvedActive } from './claim-active-path.js';
import { withResolvedClosed } from './claim-closed-path.js';
import { withResolvedNow } from './claim-now-default.js';
import { diskDoingFs } from '../claude/statusline-doing.js';
import { heartbeatCommand } from './claim-heartbeat.js';
import { archiveClaims, closeClaim, openClaim } from './cli-claim-commands.js';
import { adoptClaim, setHandoffClaim } from './cli-claim-handoff-commands.js';
import { assertWatcherLive } from './cli-comms-assert-watcher-live.js';
import {
  activeAgents,
  listClaims,
  mineClaims,
  showClaim,
  statusClaims,
  workState,
} from './cli-claim-query-commands.js';
import { appendComms, renderComms } from './cli-comms-commands.js';
import { sendComms } from './cli-comms-send.js';
import { inboxComms } from './cli-comms-inbox.js';
import { listComms, peerLivenessComms, showComms } from './cli-comms-query.js';
import { directComms, replyComms } from './cli-comms-messages.js';
import { validateComms } from './cli-comms-validate.js';
import { watchComms } from './cli-comms-watch.js';
import { preflightIdentity } from './cli-identity.js';
import { auditIdentity } from './cli-identity-audit.js';
import { commandSpec, type CommandSpec } from './cli-spec-factory.js';
import { appendJsonEntry, checkState, writeJsonBody } from './cli-json-commands.js';
import { collaborationTui } from './tui/cli.js';
import {
  claimsAdoptOptions,
  claimsCloseOptions,
  claimsOpenOptions,
  claimsSetHandoffOptions,
  commsAppendOptions,
  commsAssertWatcherLiveOptions,
  commsDirectOptions,
  commsInboxOptions,
  commsReplyOptions,
  commsSendOptions,
  commsWatchOptions,
} from './cli-spec-options.js';
import {
  checkHelp,
  claimsActiveAgentsHelp,
  claimsAdoptHelp,
  claimsArchiveStaleHelp,
  claimsCloseHelp,
  claimsHeartbeatHelp,
  claimsListHelp,
  claimsMineHelp,
  claimsOpenHelp,
  claimsSetHandoffHelp,
  claimsShowHelp,
  claimsStatusHelp,
  claimsWorkStateHelp,
  commsAppendHelp,
  commsAssertWatcherLiveHelp,
  commsDirectHelp,
  commsInboxHelp,
  commsListHelp,
  commsPeerLivenessHelp,
  commsRenderHelp,
  commsReplyHelp,
  commsSendHelp,
  commsShowHelp,
  commsValidateHelp,
  commsWatchHelp,
  conversationAppendHelp,
  escalationCloseHelp,
  escalationOpenHelp,
  identityAuditHelp,
  identityPreflightHelp,
  tuiHelp,
} from './cli-spec-help.js';
import { updateActiveClaimsFile } from './state-io.js';

const heartbeatClaim = heartbeatCommand({
  updateClaims: updateActiveClaimsFile,
  doingFs: diskDoingFs,
  clock: () => new Date().toISOString(),
});

export const specs: Readonly<Record<string, CommandSpec>> = {
  'identity:preflight': commandSpec({
    help: identityPreflightHelp,
    options: ['platform', 'model', 'active', 'now'],
    handler: (options, env, runtime) => preflightIdentity(options, env, runtime),
  }),
  'identity:audit': commandSpec({
    help: identityAuditHelp,
    options: ['now', 'active', 'closed', 'thread-record', 'comms-dir'],
    handler: (options, _env, runtime) => auditIdentity(options, runtime),
  }),
  'comms:append': commandSpec({
    help: commsAppendHelp,
    options: commsAppendOptions,
    handler: appendComms,
  }),
  'comms:send': commandSpec({
    help: commsSendHelp,
    options: commsSendOptions,
    handler: sendComms,
  }),
  'comms:render': commandSpec({
    help: commsRenderHelp,
    options: ['comms-dir', 'output'],
    handler: renderComms,
  }),
  'comms:list': commandSpec({
    // `now` is accepted and ignored (F-79): a read-only projection with no
    // time-dependent behaviour, so a caller passing `--now` for cross-command
    // symmetry is not rejected by the dispatch-time option allowlist.
    help: commsListHelp,
    options: ['comms-dir', 'tail', 'since', 'now'],
    handler: listComms,
  }),
  'comms:show': commandSpec({
    help: commsShowHelp,
    options: ['comms-dir', 'event-id'],
    // F-80: the event id may be given as a bare positional (`comms show <id>`)
    // as well as `--event-id <id>`; the dispatcher binds the positional to the
    // `event-id` option key.
    positional: 'event-id',
    handler: showComms,
  }),
  'comms:peer-liveness': commandSpec({
    help: commsPeerLivenessHelp,
    options: ['comms-dir', 'now'],
    handler: peerLivenessComms,
  }),
  'comms:validate': commandSpec({
    help: commsValidateHelp,
    options: ['repo-root'],
    handler: validateComms,
  }),
  'comms:inbox': commandSpec({
    help: commsInboxHelp,
    options: commsInboxOptions,
    handler: inboxComms,
  }),
  'comms:watch': commandSpec({
    help: commsWatchHelp,
    options: commsWatchOptions,
    handler: watchComms,
  }),
  'comms:assert-watcher-live': commandSpec({
    help: commsAssertWatcherLiveHelp,
    options: commsAssertWatcherLiveOptions,
    handler: assertWatcherLive,
  }),
  'comms:direct': commandSpec({
    help: commsDirectHelp,
    options: commsDirectOptions,
    handler: directComms,
  }),
  'comms:reply': commandSpec({
    help: commsReplyHelp,
    options: commsReplyOptions,
    handler: replyComms,
  }),
  'claims:open': commandSpec({
    help: claimsOpenHelp,
    options: claimsOpenOptions,
    allowsFiles: true,
    handler: withResolvedActive(withResolvedNow(openClaim)),
  }),
  'claims:heartbeat': commandSpec({
    help: claimsHeartbeatHelp,
    options: ['active', 'claim-id', 'doing', 'now', 'repo-root'],
    handler: withResolvedActive(withResolvedNow(heartbeatClaim)),
  }),
  'claims:adopt': commandSpec({
    help: claimsAdoptHelp,
    options: claimsAdoptOptions,
    handler: withResolvedActive(adoptClaim),
  }),
  'claims:set-handoff': commandSpec({
    help: claimsSetHandoffHelp,
    options: claimsSetHandoffOptions,
    handler: withResolvedActive(setHandoffClaim),
  }),
  'claims:close': commandSpec({
    help: claimsCloseHelp,
    options: claimsCloseOptions,
    handler: withResolvedActive(withResolvedClosed(withResolvedNow(closeClaim))),
  }),
  'claims:archive-stale': commandSpec({
    help: claimsArchiveStaleHelp,
    options: ['active', 'closed', 'now', 'platform', 'model', 'repo-root'],
    handler: withResolvedActive(withResolvedClosed(archiveClaims)),
  }),
  'claims:list': commandSpec({
    help: claimsListHelp,
    options: ['active', 'now', 'repo-root'],
    handler: withResolvedActive(listClaims),
  }),
  'claims:mine': commandSpec({
    help: claimsMineHelp,
    options: ['active', 'platform', 'model', 'now', 'repo-root'],
    handler: withResolvedActive(mineClaims),
  }),
  'claims:show': commandSpec({
    help: claimsShowHelp,
    options: ['active', 'claim-id', 'now', 'repo-root'],
    handler: withResolvedActive(showClaim),
  }),
  'claims:status': commandSpec({
    help: claimsStatusHelp,
    options: ['active', 'now', 'repo-root'],
    handler: withResolvedActive(statusClaims),
  }),
  'claims:active-agents': commandSpec({
    help: claimsActiveAgentsHelp,
    options: ['active', 'closed', 'now', 'repo-root'],
    handler: withResolvedActive(activeAgents),
  }),
  'claims:work-state': commandSpec({
    help: claimsWorkStateHelp,
    options: ['active', 'closed', 'comms-dir', 'now', 'repo-root'],
    handler: withResolvedActive(workState),
  }),
  'tui:': commandSpec({
    help: tuiHelp,
    options: ['format', 'repo-root', 'active', 'closed', 'comms-dir', 'now', 'poll-ms'],
    handler: (options, _env, runtime) => collaborationTui(options, runtime),
  }),
  'conversation:append': commandSpec({
    help: conversationAppendHelp,
    options: ['file', 'entry-json'],
    handler: appendJsonEntry,
  }),
  'escalation:open': commandSpec({
    help: escalationOpenHelp,
    options: ['file', 'body-json'],
    handler: writeJsonBody,
  }),
  'escalation:close': commandSpec({
    help: escalationCloseHelp,
    options: ['file', 'body-json'],
    handler: writeJsonBody,
  }),
  'check:': commandSpec({
    help: checkHelp,
    options: ['active', 'closed', 'comms-dir'],
    handler: checkState,
  }),
};
