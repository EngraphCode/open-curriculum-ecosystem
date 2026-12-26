/**
 * Fixture-matrix coverage for the pure session-shape resolver: ARC liveness
 * (present-fresh / present-stale / absent / participant mismatch) and soft
 * degradation on missing inputs.
 *
 * All inputs are explicit literals — no filesystem, no clock, no env.
 */
import { describe, expect, it } from 'vitest';

import {
  resolveSessionShape,
  type ExperimentsEntry,
} from '../../src/claude/statusline-session-shape';

const NOW = '2026-06-12T12:00:00Z';

function arc(name: string, mtimeIso: string): ExperimentsEntry {
  return { name, mtimeIso };
}

describe('resolveSessionShape — ARC liveness', () => {
  it('raises the wing for a fresh channel naming this agent', () => {
    const shape = resolveSessionShape({
      ownAgentName: 'Monsoon guards Cirrus',
      experimentsListing: [
        arc('arc-monsoon-guards-cirrus-and-fern/README.md', '2026-06-12T11:50:00Z'),
      ],
      nowIso: NOW,
    });

    expect(shape.arcActive).toBe(true);
  });

  it('keeps the wing down for a stale channel naming this agent', () => {
    const shape = resolveSessionShape({
      ownAgentName: 'Monsoon guards Cirrus',
      experimentsListing: [
        arc('arc-monsoon-guards-cirrus-and-fern/README.md', '2026-06-12T10:00:00Z'),
      ],
      nowIso: NOW,
    });

    expect(shape.arcActive).toBe(false);
  });

  it('raises the wing for a channel written exactly at the window edge', () => {
    // 1800s window, inclusive: NOW minus exactly 1800s still counts.
    const shape = resolveSessionShape({
      ownAgentName: 'Monsoon guards Cirrus',
      experimentsListing: [
        arc('arc-monsoon-guards-cirrus-and-fern/README.md', '2026-06-12T11:30:00Z'),
      ],
      nowIso: NOW,
    });

    expect(shape.arcActive).toBe(true);
  });

  it('keeps the wing down one second outside the window', () => {
    const shape = resolveSessionShape({
      ownAgentName: 'Monsoon guards Cirrus',
      experimentsListing: [
        arc('arc-monsoon-guards-cirrus-and-fern/README.md', '2026-06-12T11:29:59Z'),
      ],
      nowIso: NOW,
    });

    expect(shape.arcActive).toBe(false);
  });

  it('keeps the wing down for a fresh channel naming other participants', () => {
    const shape = resolveSessionShape({
      ownAgentName: 'Monsoon guards Cirrus',
      experimentsListing: [
        arc('arc-fern-lifts-mulch-and-tempest/README.md', '2026-06-12T11:59:00Z'),
      ],
      nowIso: NOW,
    });

    expect(shape.arcActive).toBe(false);
  });

  it('matches participant names across separator conventions', () => {
    const shape = resolveSessionShape({
      ownAgentName: 'Monsoon guards Cirrus',
      experimentsListing: [arc('Monsoon_Guards_Cirrus.gelling.md', '2026-06-12T11:59:00Z')],
      nowIso: NOW,
    });

    expect(shape.arcActive).toBe(true);
  });

  it('keeps the wing down for a future-dated channel (clock skew yields a negative age)', () => {
    const shape = resolveSessionShape({
      ownAgentName: 'Monsoon guards Cirrus',
      experimentsListing: [
        arc('arc-monsoon-guards-cirrus-and-fern/README.md', '2026-06-12T12:05:00Z'),
      ],
      nowIso: NOW,
    });

    expect(shape.arcActive).toBe(false);
  });
});

describe('resolveSessionShape — soft degradation', () => {
  it('keeps the wing down when the listing is unreadable', () => {
    const shape = resolveSessionShape({
      ownAgentName: 'Monsoon guards Cirrus',
      experimentsListing: undefined,
      nowIso: NOW,
    });

    expect(shape).toStrictEqual({ arcActive: false });
  });

  it('keeps the wing down without an identity to match a channel to', () => {
    const shape = resolveSessionShape({
      ownAgentName: undefined,
      experimentsListing: [arc('arc-fern-and-tempest/README.md', '2026-06-12T11:59:00Z')],
      nowIso: NOW,
    });

    expect(shape).toStrictEqual({ arcActive: false });
  });
});
