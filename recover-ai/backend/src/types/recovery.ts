export type RootCause = 
  | 'BANK_TIMEOUT'
  | 'NETWORK_TIMEOUT'
  | 'INSUFFICIENT_FUNDS'
  | 'ISSUER_DECLINE'
  | 'RISK_BLOCK'
  | 'CARD_EXPIRED'
  | 'OTP_FAILURE';

export type DecisionAction = 'RETRY' | 'NOTIFY' | 'ALTERNATIVE_METHOD' | 'BLOCK' | 'PENDING';

export interface BasePayment {
  paymentId: string;
  amount: number;
  method: string;
  failureReason: string;
  attempts: number;
}

export interface FailureClassification {
  rootCause: RootCause;
  confidence: 'LOW' | 'MEDIUM' | 'HIGH';
}

export interface RecoveryPrediction {
  recoveryProbability: number;
  confidence: 'LOW' | 'MEDIUM' | 'HIGH';
  predictedAction: DecisionAction;
}

export interface Decision {
  action: DecisionAction;
}

export interface RiskDecision {
  isApproved: boolean;
  retryCount: number;
  reason: string;
}

export interface RecoveryOutcome {
  status: 'RECOVERED' | 'NOT_RECOVERED' | 'BLOCKED' | 'SCHEDULED' | 'NOTIFIED';
  reason: string;
}

export interface ProcessedPayment {
  payment: BasePayment;
  classification: FailureClassification;
  prediction: RecoveryPrediction;
  decision: Decision;
  riskDecision: RiskDecision;
  outcome: RecoveryOutcome;
}
