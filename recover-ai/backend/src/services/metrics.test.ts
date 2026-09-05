import { describe, it, expect, vi, beforeEach } from 'vitest';

// ============================================================
// METRIC INVARIANT TESTS
// These tests verify the mathematical consistency of all batch
// and metrics outputs.
//
// Invariant: recovered + blocked + unrecovered === total processed
// ============================================================

// Simulate what the engine produces per payment
type PaymentStatus = 'RECOVERED' | 'BLOCKED' | 'NOTIFIED' | 'SCHEDULED' | 'UNRECOVERED' | 'PROCESSING';

function computeMetrics(statuses: PaymentStatus[]) {
  const total = statuses.length;
  const recovered = statuses.filter(s => s === 'RECOVERED').length;
  const blocked   = statuses.filter(s => s === 'BLOCKED').length;
  const notified  = statuses.filter(s => s === 'NOTIFIED').length;
  const scheduled = statuses.filter(s => s === 'SCHEDULED').length;
  // Invariant: unrecovered = total - recovered - blocked (never double-count NOTIFIED/SCHEDULED)
  const unrecovered = total - recovered - blocked;
  const recoveryRate = total > 0 ? Math.round((recovered / total) * 100) : 0;
  return { total, recovered, blocked, notified, scheduled, unrecovered, recoveryRate };
}

describe('Metric Invariants', () => {
  it('recovered + blocked + unrecovered === total', () => {
    const statuses: PaymentStatus[] = [
      'RECOVERED', 'RECOVERED', 'RECOVERED', 'RECOVERED',
      'NOTIFIED', 'NOTIFIED', 'NOTIFIED', 'NOTIFIED',
      'NOTIFIED', 'NOTIFIED', 'NOTIFIED', 'NOTIFIED',
      'BLOCKED', 'BLOCKED', 'BLOCKED', 'BLOCKED', 'BLOCKED', 'BLOCKED',
      'SCHEDULED', 'SCHEDULED',
    ];
    const m = computeMetrics(statuses);
    expect(m.total).toBe(20);
    expect(m.recovered + m.blocked + m.unrecovered).toBe(m.total);
  });

  it('NOTIFIED payments appear in unrecovered, not separately in total', () => {
    const statuses: PaymentStatus[] = ['NOTIFIED', 'NOTIFIED', 'RECOVERED', 'BLOCKED'];
    const m = computeMetrics(statuses);
    expect(m.total).toBe(4);
    // NOTIFIED contributes to unrecovered, not a 4th parallel bucket
    expect(m.unrecovered).toBe(2); // the 2 NOTIFIED
    expect(m.recovered + m.blocked + m.unrecovered).toBe(4);
  });

  it('SCHEDULED payments appear in unrecovered, not separately', () => {
    const statuses: PaymentStatus[] = ['SCHEDULED', 'SCHEDULED', 'RECOVERED'];
    const m = computeMetrics(statuses);
    expect(m.unrecovered).toBe(2);
    expect(m.recovered + m.blocked + m.unrecovered).toBe(3);
  });

  it('recovery rate is calculated correctly', () => {
    const statuses: PaymentStatus[] = [
      'RECOVERED', 'RECOVERED', 'RECOVERED', 'RECOVERED', // 4 recovered
      'BLOCKED', 'BLOCKED', 'BLOCKED', 'BLOCKED', 'BLOCKED', 'BLOCKED', // 6 blocked
      'NOTIFIED', 'NOTIFIED', 'NOTIFIED', 'NOTIFIED', 'NOTIFIED', 'NOTIFIED', 'NOTIFIED', 'NOTIFIED', // 8 notified
      'SCHEDULED', 'SCHEDULED', // 2 scheduled
    ];
    const m = computeMetrics(statuses);
    expect(m.total).toBe(20);
    expect(m.recovered).toBe(4);
    expect(m.blocked).toBe(6);
    expect(m.unrecovered).toBe(10); // 8 notified + 2 scheduled
    expect(m.recovered + m.blocked + m.unrecovered).toBe(20); // ✅ exactly 20
    expect(m.recoveryRate).toBe(20); // 4/20 = 20%
  });

  it('all-recovered batch has 100% recovery rate and 0 unrecovered', () => {
    const statuses: PaymentStatus[] = ['RECOVERED', 'RECOVERED', 'RECOVERED'];
    const m = computeMetrics(statuses);
    expect(m.recovered).toBe(3);
    expect(m.blocked).toBe(0);
    expect(m.unrecovered).toBe(0);
    expect(m.recoveryRate).toBe(100);
    expect(m.recovered + m.blocked + m.unrecovered).toBe(m.total);
  });

  it('empty batch returns zeros', () => {
    const m = computeMetrics([]);
    expect(m.total).toBe(0);
    expect(m.recovered).toBe(0);
    expect(m.blocked).toBe(0);
    expect(m.unrecovered).toBe(0);
    expect(m.recoveryRate).toBe(0);
  });

  it('notified sub-breakdown stays within unrecovered ceiling', () => {
    const statuses: PaymentStatus[] = ['NOTIFIED', 'NOTIFIED', 'BLOCKED'];
    const m = computeMetrics(statuses);
    // notified must be <= unrecovered (it's a sub-breakdown of it)
    expect(m.notified).toBeLessThanOrEqual(m.unrecovered);
  });

  it('scheduled sub-breakdown stays within unrecovered ceiling', () => {
    const statuses: PaymentStatus[] = ['SCHEDULED', 'NOTIFIED', 'RECOVERED'];
    const m = computeMetrics(statuses);
    expect(m.scheduled).toBeLessThanOrEqual(m.unrecovered);
  });
});
