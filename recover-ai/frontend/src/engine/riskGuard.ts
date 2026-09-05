import type { Payment, Decision, RiskDecision } from './types';

const MAX_RETRIES = 3;

export const evaluateRisk = (payment: Payment, decision: Decision): RiskDecision => {
  const currentAttempt = payment.previousAttempts + 1; // 1-based indexing for the current try

  if (decision.action === 'BLOCK') {
    return {
      isApproved: false,
      retryCount: payment.previousAttempts,
      reason: 'Agent requested hard block.'
    };
  }

  if (currentAttempt > MAX_RETRIES) {
    return {
      isApproved: false,
      retryCount: MAX_RETRIES,
      reason: 'Retry ceiling reached'
    };
  }

  // Hard risk veto for very high amounts over multiple attempts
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
