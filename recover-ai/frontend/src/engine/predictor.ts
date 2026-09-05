import type { Payment, FailureClassification, RecoveryPrediction, DecisionAction } from './types';

export const predictRecovery = (payment: Payment, classification: FailureClassification): RecoveryPrediction => {
  let probability = 0;
  let predictedAction: DecisionAction = 'RETRY';

  switch (classification.rootCause) {
    case 'BANK_TIMEOUT':
    case 'NETWORK_TIMEOUT':
      probability = payment.amount > 50000 ? 75 : 92;
      predictedAction = 'RETRY';
      break;
    case 'INSUFFICIENT_FUNDS':
      probability = 45;
      predictedAction = 'NOTIFY';
      break;
    case 'ISSUER_DECLINE':
      probability = 30;
      predictedAction = payment.method === 'CARD' ? 'ALTERNATIVE_METHOD' : 'NOTIFY';
      break;
    case 'RISK_BLOCK':
      probability = 5;
      predictedAction = 'BLOCK';
      break;
    case 'CARD_EXPIRED':
      probability = 15;
      predictedAction = 'NOTIFY';
      break;
    case 'OTP_FAILURE':
      probability = 65;
      predictedAction = 'RETRY';
      break;
    default:
      probability = 50;
      predictedAction = 'RETRY';
  }

  // Degrade probability on successive attempts
  probability = Math.max(0, probability - (payment.previousAttempts * 20));

  return {
    recoveryProbability: probability,
    confidence: probability > 80 ? 'HIGH' : probability > 40 ? 'MEDIUM' : 'LOW',
    predictedAction
  };
};
