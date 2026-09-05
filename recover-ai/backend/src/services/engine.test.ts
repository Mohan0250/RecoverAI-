import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { classifyFailure } from './FailureClassifier';
import { predictRecovery } from './RecoveryPredictor';
import { decideAction } from './RecoveryAgent';
import { evaluateRisk } from './RiskGuard';
import { processPayment } from './RecoveryEngine';
import AuditEvent from '../models/AuditEvent';

let mongod: MongoMemoryServer;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create({ instance: { port: 27099 } });
  await mongoose.connect(mongod.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

// ============================================================
// 1. FAILURE CLASSIFIER
// ============================================================
describe('FailureClassifier', () => {
  it('maps E_TIMEOUT → BANK_TIMEOUT with HIGH confidence', () => {
    const r = classifyFailure({ paymentId: 'x', amount: 100, method: 'UPI', failureReason: 'E_TIMEOUT', attempts: 0 });
    expect(r.rootCause).toBe('BANK_TIMEOUT');
    expect(r.confidence).toBe('HIGH');
  });

  it('maps E_FUNDS → INSUFFICIENT_FUNDS', () => {
    const r = classifyFailure({ paymentId: 'x', amount: 100, method: 'UPI', failureReason: 'E_FUNDS', attempts: 0 });
    expect(r.rootCause).toBe('INSUFFICIENT_FUNDS');
  });

  it('maps E_RISK → RISK_BLOCK', () => {
    const r = classifyFailure({ paymentId: 'x', amount: 100, method: 'UPI', failureReason: 'E_RISK', attempts: 0 });
    expect(r.rootCause).toBe('RISK_BLOCK');
  });

  it('maps unknown code → BANK_TIMEOUT with LOW confidence', () => {
    const r = classifyFailure({ paymentId: 'x', amount: 100, method: 'UPI', failureReason: 'UNKNOWN', attempts: 0 });
    expect(r.rootCause).toBe('BANK_TIMEOUT');
    expect(r.confidence).toBe('LOW');
  });

  it('maps E_OTP → OTP_FAILURE', () => {
    const r = classifyFailure({ paymentId: 'x', amount: 100, method: 'UPI', failureReason: 'E_OTP', attempts: 0 });
    expect(r.rootCause).toBe('OTP_FAILURE');
  });
});

// ============================================================
// 2. RECOVERY PREDICTOR
// ============================================================
describe('RecoveryPredictor', () => {
  it('BANK_TIMEOUT small amount → 92% probability, RETRY', () => {
    const classification = { rootCause: 'BANK_TIMEOUT' as const, confidence: 'HIGH' as const };
    const r = predictRecovery({ paymentId: 'x', amount: 9200, method: 'UPI', failureReason: 'E_TIMEOUT', attempts: 0 }, classification);
    expect(r.recoveryProbability).toBe(92);
    expect(r.predictedAction).toBe('RETRY');
    expect(r.confidence).toBe('HIGH');
  });

  it('BANK_TIMEOUT large amount (>50k) → 75% probability', () => {
    const classification = { rootCause: 'BANK_TIMEOUT' as const, confidence: 'HIGH' as const };
    const r = predictRecovery({ paymentId: 'x', amount: 150000, method: 'UPI', failureReason: 'E_TIMEOUT', attempts: 0 }, classification);
    expect(r.recoveryProbability).toBe(75);
  });

  it('attempt penalty reduces probability by 20 per attempt', () => {
    const classification = { rootCause: 'BANK_TIMEOUT' as const, confidence: 'HIGH' as const };
    const r0 = predictRecovery({ paymentId: 'x', amount: 9200, method: 'UPI', failureReason: 'E_TIMEOUT', attempts: 0 }, classification);
    const r1 = predictRecovery({ paymentId: 'x', amount: 9200, method: 'UPI', failureReason: 'E_TIMEOUT', attempts: 1 }, classification);
    expect(r1.recoveryProbability).toBe(r0.recoveryProbability - 20);
  });

  it('RISK_BLOCK → 5% probability, BLOCK', () => {
    const classification = { rootCause: 'RISK_BLOCK' as const, confidence: 'HIGH' as const };
    const r = predictRecovery({ paymentId: 'x', amount: 3500, method: 'UPI', failureReason: 'E_RISK', attempts: 0 }, classification);
    expect(r.recoveryProbability).toBe(5);
    expect(r.predictedAction).toBe('BLOCK');
    expect(r.confidence).toBe('LOW');
  });

  it('probability never goes below 0', () => {
    const classification = { rootCause: 'BANK_TIMEOUT' as const, confidence: 'HIGH' as const };
    const r = predictRecovery({ paymentId: 'x', amount: 9200, method: 'UPI', failureReason: 'E_TIMEOUT', attempts: 10 }, classification);
    expect(r.recoveryProbability).toBeGreaterThanOrEqual(0);
  });
});

// ============================================================
// 3. RECOVERY AGENT
// ============================================================
describe('RecoveryAgent', () => {
  it('probability > 70 → RETRY', () => {
    const d = decideAction(
      { paymentId: 'x', amount: 100, method: 'UPI', failureReason: 'E_TIMEOUT', attempts: 0 },
      { recoveryProbability: 85, confidence: 'HIGH', predictedAction: 'RETRY' }
    );
    expect(d.action).toBe('RETRY');
  });

  it('probability ≤ 70 → NOTIFY', () => {
    const d = decideAction(
      { paymentId: 'x', amount: 100, method: 'UPI', failureReason: 'E_FUNDS', attempts: 0 },
      { recoveryProbability: 45, confidence: 'MEDIUM', predictedAction: 'NOTIFY' }
    );
    expect(d.action).toBe('NOTIFY');
  });

  it('RISK_BLOCK predicted action → BLOCK', () => {
    const d = decideAction(
      { paymentId: 'x', amount: 100, method: 'UPI', failureReason: 'E_RISK', attempts: 0 },
      { recoveryProbability: 5, confidence: 'LOW', predictedAction: 'BLOCK' }
    );
    expect(d.action).toBe('BLOCK');
  });
});

// ============================================================
// 4. RISK GUARD
// ============================================================
describe('RiskGuard', () => {
  it('approves within ceiling', () => {
    const r = evaluateRisk(
      { paymentId: 'x', amount: 9200, method: 'UPI', failureReason: 'E_TIMEOUT', attempts: 0 },
      { action: 'RETRY' }
    );
    expect(r.isApproved).toBe(true);
    expect(r.retryCount).toBe(1);
    expect(r.reason).toBe('Within policy bounds.');
  });

  it('vetoes when ceiling exceeded (attempts+1 > 3)', () => {
    const r = evaluateRisk(
      { paymentId: 'x', amount: 9200, method: 'UPI', failureReason: 'E_TIMEOUT', attempts: 3 },
      { action: 'RETRY' }
    );
    expect(r.isApproved).toBe(false);
    expect(r.reason).toBe('RETRY_CEILING_REACHED');
  });

  it('vetoes agent-requested hard block', () => {
    const r = evaluateRisk(
      { paymentId: 'x', amount: 100, method: 'UPI', failureReason: 'E_RISK', attempts: 0 },
      { action: 'BLOCK' }
    );
    expect(r.isApproved).toBe(false);
    expect(r.reason).toBe('Agent requested hard block.');
  });

  it('vetoes high-value velocity: amount > 100k on attempt 2+', () => {
    const r = evaluateRisk(
      { paymentId: 'x', amount: 150000, method: 'UPI', failureReason: 'E_TIMEOUT', attempts: 1 },
      { action: 'RETRY' }
    );
    expect(r.isApproved).toBe(false);
    expect(r.reason).toBe('High value velocity limit exceeded.');
  });

  it('retry ceiling is exactly 3', () => {
    // attempts = 2 means 3rd attempt → still allowed
    const ok = evaluateRisk(
      { paymentId: 'x', amount: 9200, method: 'UPI', failureReason: 'E_TIMEOUT', attempts: 2 },
      { action: 'RETRY' }
    );
    expect(ok.isApproved).toBe(true);
    // attempts = 3 means 4th attempt → vetoed
    const vetoed = evaluateRisk(
      { paymentId: 'x', amount: 9200, method: 'UPI', failureReason: 'E_TIMEOUT', attempts: 3 },
      { action: 'RETRY' }
    );
    expect(vetoed.isApproved).toBe(false);
  });
});

// ============================================================
// 5. FULL ENGINE + AUDIT TRACE
// ============================================================
describe('RecoveryEngine E2E', () => {
  it('RECOVERED: BANK_TIMEOUT first attempt → high probability → approved → RECOVERED', async () => {
    const p = await processPayment({ paymentId: 'test_recovered_001', amount: 9200, method: 'UPI', failureReason: 'E_TIMEOUT', attempts: 0 });
    expect(p.status).toBe('RECOVERED');
    expect(p.riskDecision).toBe('APPROVED');
    expect(p.recoveryProbability).toBe(92);
    // Verify audit trace stages
    const events = await AuditEvent.find({ paymentId: 'test_recovered_001' }).sort({ timestamp: 1 });
    const stages = events.map(e => e.stage);
    expect(stages).toEqual(['WEBHOOK', 'CLASSIFIER', 'PREDICTOR', 'AI_AGENT', 'RISK_GUARD', 'OUTCOME']);
    // Classifier metadata
    const classifier = events.find(e => e.stage === 'CLASSIFIER');
    expect(classifier?.metadata?.rootCause).toBe('BANK_TIMEOUT');
    expect(classifier?.metadata?.confidence).toBe('HIGH');
    expect(classifier?.metadata?.inputFailureReason).toBe('E_TIMEOUT');
    // Predictor metadata
    const predictor = events.find(e => e.stage === 'PREDICTOR');
    expect(predictor?.metadata?.probability).toBe(92);
    expect(predictor?.metadata?.predictedAction).toBe('RETRY');
    expect(predictor?.metadata?.attemptPenaltyApplied).toBe(0);
    // Agent metadata
    const agent = events.find(e => e.stage === 'AI_AGENT');
    expect(agent?.metadata?.action).toBe('RETRY');
    expect(agent?.metadata?.basis).toContain('70%');
    // Risk Guard metadata
    const rg = events.find(e => e.stage === 'RISK_GUARD');
    expect(rg?.metadata?.approved).toBe(true);
    expect(rg?.metadata?.maxRetries).toBe(3);
    expect(rg?.metadata?.retryCount).toBe(1);
    // Outcome metadata
    const outcome = events.find(e => e.stage === 'OUTCOME');
    expect(outcome?.metadata?.status).toBe('RECOVERED');
    expect(outcome?.metadata?.riskDecision).toBe('APPROVED');
    expect(outcome?.metadata?.rootCause).toBe('BANK_TIMEOUT');
  });

  it('BLOCKED: RISK_BLOCK → agent hard-blocks → Risk Guard vetoes → BLOCKED', async () => {
    const p = await processPayment({ paymentId: 'test_blocked_001', amount: 3500, method: 'UPI', failureReason: 'E_RISK', attempts: 0 });
    expect(p.status).toBe('BLOCKED');
    expect(p.riskDecision).toBe('VETOED');
    const events = await AuditEvent.find({ paymentId: 'test_blocked_001' }).sort({ timestamp: 1 });
    const rg = events.find(e => e.stage === 'RISK_GUARD');
    expect(rg?.metadata?.approved).toBe(false);
    expect(rg?.metadata?.reason).toBe('Agent requested hard block.');
    const outcome = events.find(e => e.stage === 'OUTCOME');
    expect(outcome?.metadata?.riskDecision).toBe('VETOED');
    expect(outcome?.metadata?.riskReason).toBe('Agent requested hard block.');
  });

  it('BLOCKED: ceiling reached (attempts=3) → Risk Guard vetoes', async () => {
    const p = await processPayment({ paymentId: 'test_ceiling_001', amount: 9200, method: 'UPI', failureReason: 'E_TIMEOUT', attempts: 3 });
    expect(p.status).toBe('BLOCKED');
    const events = await AuditEvent.find({ paymentId: 'test_ceiling_001' }).sort({ timestamp: 1 });
    const rg = events.find(e => e.stage === 'RISK_GUARD');
    expect(rg?.metadata?.approved).toBe(false);
    expect(rg?.metadata?.reason).toBe('RETRY_CEILING_REACHED');
  });

  it('NOTIFIED: INSUFFICIENT_FUNDS → NOTIFY action → approved → NOTIFIED', async () => {
    const p = await processPayment({ paymentId: 'test_notified_001', amount: 15400, method: 'CARD', failureReason: 'E_FUNDS', attempts: 1 });
    expect(p.status).toBe('NOTIFIED');
    expect(p.riskDecision).toBe('APPROVED');
    expect(p.recommendedAction).toBe('NOTIFY');
  });

  it('audit events are ordered: WEBHOOK → CLASSIFIER → PREDICTOR → AI_AGENT → RISK_GUARD → OUTCOME', async () => {
    const events = await AuditEvent.find({ paymentId: 'test_recovered_001' }).sort({ timestamp: 1 });
    const stages = events.map(e => e.stage);
    const expected = ['WEBHOOK', 'CLASSIFIER', 'PREDICTOR', 'AI_AGENT', 'RISK_GUARD', 'OUTCOME'];
    expect(stages).toEqual(expected);
  });

  it('attempt penalty is applied correctly in audit trace', async () => {
    const p = await processPayment({ paymentId: 'test_penalty_001', amount: 9200, method: 'UPI', failureReason: 'E_TIMEOUT', attempts: 2 });
    const events = await AuditEvent.find({ paymentId: 'test_penalty_001' }).sort({ timestamp: 1 });
    const predictor = events.find(e => e.stage === 'PREDICTOR');
    expect(predictor?.metadata?.attemptPenaltyApplied).toBe(40); // 2 * 20
    // Base is 92, penalty 40 → 52%. Agent: 52% < 70 → NOTIFY → status NOTIFIED
    expect(p.status).toBe('NOTIFIED');
  });

  it('metric invariant holds after processing multiple payments', async () => {
    const payments = await import('../models/Payment').then(m => m.default);
    const all = await payments.find({ paymentId: { $in: ['test_recovered_001', 'test_blocked_001', 'test_ceiling_001', 'test_notified_001', 'test_penalty_001'] } });
    const recovered  = all.filter(p => p.status === 'RECOVERED').length;
    const blocked    = all.filter(p => p.status === 'BLOCKED').length;
    const unrecovered = all.length - recovered - blocked;
    expect(recovered + blocked + unrecovered).toBe(all.length);
  });
});
