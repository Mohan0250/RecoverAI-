import type { BasePayment, Decision, RiskDecision } from '../types/recovery';

const MAX_RETRIES = 3;

export const evaluateRisk = (payment: BasePayment, decision: Decision): RiskDecision => {
  const currentAttempt = payment.attempts + 1;

  if (decision.action === 'BLOCK') {
    return {
      isApproved: false,
      retryCount: payment.attempts,
      reason: 'Agent requested hard block.'
    };
  }

  if (currentAttempt > MAX_RETRIES) {
    return {
      isApproved: false,
      retryCount: MAX_RETRIES,
      reason: 'RETRY_CEILING_REACHED'
    };
  }

  if (payment.amount > 100000 && currentAttempt > 1) {
    return {
      isApproved: false,
      retryCount: currentAttempt,
      reason: 'High value velocity limit exceeded.'
    };
  }

  return {
    isApproved: true,
    retryCount: currentAttempt,
    reason: 'Within policy bounds.'
  };
};
