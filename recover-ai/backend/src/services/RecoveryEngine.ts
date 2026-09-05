import Payment, { IPayment } from '../models/Payment';
import AuditEvent from '../models/AuditEvent';
import { classifyFailure } from './FailureClassifier';
import { predictRecovery } from './RecoveryPredictor';
import { decideAction } from './RecoveryAgent';
import { evaluateRisk } from './RiskGuard';
import type { RecoveryOutcome, BasePayment } from '../types/recovery';

export const processPayment = async (rawPaymentData: Partial<IPayment>): Promise<IPayment> => {
  // Create or retrieve Payment
  let payment = await Payment.findOne({ paymentId: rawPaymentData.paymentId });
  if (!payment) {
    payment = new Payment(rawPaymentData);
  } else {
    payment.attempts += 1; // Increment attempt if processing again
  }

  await payment.save();

  const basePayment: BasePayment = {
    paymentId: payment.paymentId,
    amount: payment.amount,
    method: payment.method,
    failureReason: payment.failureReason,
    attempts: payment.attempts,
  };

  const createAudit = async (stage: string, event: string, metadata?: any) => {
    await AuditEvent.create({
      paymentId: payment!.paymentId,
      stage,
      event,
      metadata
    });
  };

  await createAudit('WEBHOOK', 'Payment event received.', {
    amount: payment.amount,
    method: payment.method,
    failureReason: payment.failureReason,
    attempts: payment.attempts,
    maxAttempts: payment.maxAttempts
  });

  const classification = classifyFailure(basePayment);
  await createAudit('CLASSIFIER', 'Root cause identified.', {
    rootCause: classification.rootCause,
    confidence: classification.confidence,
    inputFailureReason: payment.failureReason
  });

  const prediction = predictRecovery(basePayment, classification);
  await createAudit('PREDICTOR', 'Recovery probability calculated.', {
    probability: prediction.recoveryProbability,
    confidence: prediction.confidence,
    predictedAction: prediction.predictedAction,
    rootCause: classification.rootCause,
    attemptPenaltyApplied: payment.attempts * 20
  });

  const decision = decideAction(basePayment, prediction);
  await createAudit('AI_AGENT', 'Recommended action selected.', {
    action: decision.action,
    probability: prediction.recoveryProbability,
    basis: prediction.recoveryProbability > 70
      ? 'Probability above 70% threshold — RETRY selected'
      : decision.action === 'BLOCK'
        ? 'Root cause is RISK_BLOCK — hard block required'
        : decision.action === 'ALTERNATIVE_METHOD'
          ? 'Issuer decline on CARD — alternative method recommended'
          : 'Probability below 70% threshold — NOTIFY selected'
  });

  const riskDecision = evaluateRisk(basePayment, decision);
  await createAudit('RISK_GUARD', 'Policy decision made.', {
    approved: riskDecision.isApproved,
    reason: riskDecision.reason,
    retryCount: riskDecision.retryCount,
    maxRetries: 3,
    action: decision.action
  });

  let outcomeStatus = 'PROCESSING';
  let outcomeReason = '';

  if (!riskDecision.isApproved) {
    outcomeStatus = 'BLOCKED';
    outcomeReason = riskDecision.reason;
  } else {
    switch (decision.action) {
      case 'RETRY':
        if (prediction.recoveryProbability > 80) {
          outcomeStatus = 'RECOVERED';
          outcomeReason = 'Retry successful';
        } else {
          outcomeStatus = 'SCHEDULED';
          outcomeReason = 'Retry queued';
        }
        break;
      case 'NOTIFY':
        outcomeStatus = 'NOTIFIED';
        outcomeReason = 'Customer notification sent';
        break;
      case 'ALTERNATIVE_METHOD':
        outcomeStatus = 'SCHEDULED';
        outcomeReason = 'Alternative flow queued';
        break;
      case 'BLOCK':
      default:
        outcomeStatus = 'BLOCKED';
        outcomeReason = 'Agent hard block';
        break;
    }
  }

  await createAudit('OUTCOME', 'Final result recorded.', {
    status: outcomeStatus,
    reason: outcomeReason,
    rootCause: classification.rootCause,
    recommendedAction: decision.action,
    riskDecision: riskDecision.isApproved ? 'APPROVED' : 'VETOED',
    riskReason: riskDecision.reason,
    retryCount: riskDecision.retryCount,
    recoveryProbability: prediction.recoveryProbability
  });

  payment.recoveryProbability = prediction.recoveryProbability;
  payment.confidence = prediction.confidence;
  payment.recommendedAction = decision.action;
  payment.riskDecision = riskDecision.isApproved ? 'APPROVED' : 'VETOED';
  payment.status = outcomeStatus;
  
  await payment.save();

  return payment;
};
