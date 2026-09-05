import type { Payment, RecoveryPrediction, Decision } from './types';

export const decideAction = (_payment: Payment, prediction: RecoveryPrediction): Decision => {
  if (prediction.predictedAction === 'BLOCK') {
    return { action: 'BLOCK' };
  }

  if (prediction.predictedAction === 'ALTERNATIVE_METHOD') {
    return { action: 'ALTERNATIVE_METHOD' };
  }

  if (prediction.recoveryProbability > 70) {
    return { action: 'RETRY' };
  } else if (prediction.recoveryProbability > 40) {
    return { action: 'NOTIFY' };
  } else {
    return { action: 'NOTIFY' };
  }
};
