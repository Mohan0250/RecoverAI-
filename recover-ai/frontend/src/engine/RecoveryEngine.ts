import type { Payment, ProcessedPayment, AuditEvent, RecoveryOutcome } from './types';
import { classifyFailure } from './classifier';
import { predictRecovery } from './predictor';
import { decideAction } from './agent';
import { evaluateRisk } from './riskGuard';

const createTimestamp = () => new Date().toISOString();

export const processPayment = (payment: Payment): ProcessedPayment => {
  const reasoningTrace: AuditEvent[] = [];

  // 1. Webhook Receipt
  reasoningTrace.push({
    agent: 'Webhook',
    output: `Payment ${payment.id} received`,
    reasoning: `Amount: ₹${payment.amount.toLocaleString()}`,
    timestamp: createTimestamp()
  });

  // 2. Classify
  const classification = classifyFailure(payment);
  reasoningTrace.push({
    agent: 'Classifier',
    output: `${classification.rootCause}`,
    reasoning: `Confidence: ${classification.confidence}`,
    timestamp: createTimestamp()
  });

  // 3. Predict
  const prediction = predictRecovery(payment, classification);
  reasoningTrace.push({
    agent: 'Predictor',
    output: `Recovery probability: ${prediction.recoveryProbability}%`,
    reasoning: `Confidence: ${prediction.confidence}`,
    timestamp: createTimestamp()
  });

  // 4. Decision
  const decision = decideAction(payment, prediction);
  reasoningTrace.push({
    agent: 'AI Agent',
    output: `Action selected: ${decision.action}`,
    reasoning: `Based on ${prediction.recoveryProbability}% probability`,
    timestamp: createTimestamp()
  });

  // 5. Risk Guard
  const riskDecision = evaluateRisk(payment, decision);
  reasoningTrace.push({
    agent: 'Risk Guard',
    output: riskDecision.isApproved ? 'Approved' : 'Vetoed',
    reasoning: `Retry count: ${riskDecision.retryCount} / 3. ${riskDecision.reason}`,
    timestamp: createTimestamp()
  });

  // 6. Final Outcome
  let outcome: RecoveryOutcome;
  if (!riskDecision.isApproved) {
    outcome = {
      status: 'BLOCKED',
      amountRecovered: 0,
      reason: riskDecision.reason
    };
  } else {
    // If approved, map the action to an outcome
    switch (decision.action) {
      case 'RETRY':
        // For deterministic demo purposes: High prob = RECOVERED, Med = SCHEDULED
        if (prediction.recoveryProbability > 80) {
          outcome = { status: 'RECOVERED', amountRecovered: payment.amount, reason: 'Retry successful' };
        } else {
          outcome = { status: 'SCHEDULED', amountRecovered: 0, reason: 'Retry queued' };
        }
        break;
      case 'NOTIFY':
        outcome = { status: 'NOTIFIED', amountRecovered: 0, reason: 'Customer notification sent' };
        break;
      case 'ALTERNATIVE_METHOD':
        outcome = { status: 'SCHEDULED', amountRecovered: 0, reason: 'Alternative flow queued' };
        break;
      case 'BLOCK':
      default:
        outcome = { status: 'BLOCKED', amountRecovered: 0, reason: 'Agent hard block' };
        break;
    }
  }

  reasoningTrace.push({
    agent: 'Outcome',
    output: outcome.status,
    reasoning: outcome.reason,
    timestamp: createTimestamp()
  });

  return {
    payment,
    classification,
    prediction,
    decision,
    riskDecision,
    outcome,
    reasoningTrace
  };
};
