import type { OutcomeStatus, BranchDecision } from '../types/pipeline';

export interface LiveEventDefinition {
  id: string;
  amount: number;
  paymentMethod: string;
  rootCause: string;
  recoveryProbability: number;
  recommendedAction: string;
  branch: BranchDecision;
  isBlockedByRisk: boolean;
  outcomeStatus: OutcomeStatus;
}

export const liveDemoSequence: LiveEventDefinition[] = [
  {
    id: 'pay_live_001',
    amount: 13520,
    paymentMethod: 'UPI',
    rootCause: 'Bank timeout',
    recoveryProbability: 91,
    recommendedAction: 'Retry in 5m',
    branch: 'RETRY',
    isBlockedByRisk: false,
    outcomeStatus: 'RECOVERED'
  },
  {
    id: 'pay_live_002',
    amount: 4500,
    paymentMethod: 'Card',
    rootCause: 'Insufficient funds',
    recoveryProbability: 18,
    recommendedAction: 'Notify customer',
    branch: 'NOTIFY',
    isBlockedByRisk: false,
    outcomeStatus: 'NOT_RECOVERED' // or NOTIFIED logic handles it
  },
  {
    id: 'pay_live_003',
    amount: 45000,
    paymentMethod: 'Netbanking',
    rootCause: 'Risk block',
    recoveryProbability: 0,
    recommendedAction: 'Escalate',
    branch: 'ALTERNATIVE',
    isBlockedByRisk: true,
    outcomeStatus: 'BLOCKED'
  },
  {
    id: 'pay_live_004',
    amount: 1200,
    paymentMethod: 'UPI',
    rootCause: 'Network timeout',
    recoveryProbability: 88,
    recommendedAction: 'Retry immediately',
    branch: 'RETRY',
    isBlockedByRisk: false,
    outcomeStatus: 'RECOVERED'
  },
  {
    id: 'pay_live_005',
    amount: 8500,
    paymentMethod: 'Card',
    rootCause: 'Issuer decline',
    recoveryProbability: 42,
    recommendedAction: 'Suggest UPI',
    branch: 'ALTERNATIVE',
    isBlockedByRisk: false,
    outcomeStatus: 'SCHEDULED'
  },
  {
    id: 'pay_live_006',
    amount: 2400,
    paymentMethod: 'UPI',
    rootCause: 'Bank timeout',
    recoveryProbability: 85,
    recommendedAction: 'Retry in 5m',
    branch: 'RETRY',
    isBlockedByRisk: false,
    outcomeStatus: 'NOT_RECOVERED'
  },
  {
    id: 'pay_live_007',
    amount: 9800,
    paymentMethod: 'Card',
    rootCause: 'Insufficient funds',
    recoveryProbability: 25,
    recommendedAction: 'Notify customer',
    branch: 'NOTIFY',
    isBlockedByRisk: false,
    outcomeStatus: 'NOT_RECOVERED'
  },
  {
    id: 'pay_live_008',
    amount: 60000,
    paymentMethod: 'Card',
    rootCause: 'Risk block',
    recoveryProbability: 0,
    recommendedAction: 'Block',
    branch: 'ALTERNATIVE',
    isBlockedByRisk: true,
    outcomeStatus: 'BLOCKED'
  },
  {
    id: 'pay_live_009',
    amount: 3200,
    paymentMethod: 'UPI',
    rootCause: 'Bank timeout',
    recoveryProbability: 95,
    recommendedAction: 'Retry in 1m',
    branch: 'RETRY',
    isBlockedByRisk: false,
    outcomeStatus: 'RECOVERED'
  },
  {
    id: 'pay_live_010',
    amount: 15400,
    paymentMethod: 'Netbanking',
    rootCause: 'Issuer decline',
    recoveryProbability: 38,
    recommendedAction: 'Suggest Card',
    branch: 'ALTERNATIVE',
    isBlockedByRisk: false,
    outcomeStatus: 'RECOVERED'
  },
  {
    id: 'pay_live_011',
    amount: 1800,
    paymentMethod: 'UPI',
    rootCause: 'Bank timeout',
    recoveryProbability: 82,
    recommendedAction: 'Retry in 5m',
    branch: 'RETRY',
    isBlockedByRisk: false,
    outcomeStatus: 'RECOVERED'
  },
  {
    id: 'pay_live_012',
    amount: 7200,
    paymentMethod: 'Card',
    rootCause: 'Network timeout',
    recoveryProbability: 75,
    recommendedAction: 'Retry in 10m',
    branch: 'RETRY',
    isBlockedByRisk: false,
    outcomeStatus: 'NOT_RECOVERED'
  },
  {
    id: 'pay_live_013',
    amount: 22000,
    paymentMethod: 'Netbanking',
    rootCause: 'Risk block',
    recoveryProbability: 0,
    recommendedAction: 'Block',
    branch: 'NOTIFY',
    isBlockedByRisk: true,
    outcomeStatus: 'BLOCKED'
  },
  {
    id: 'pay_live_014',
    amount: 5400,
    paymentMethod: 'UPI',
    rootCause: 'Bank timeout',
    recoveryProbability: 91,
    recommendedAction: 'Retry in 5m',
    branch: 'RETRY',
    isBlockedByRisk: false,
    outcomeStatus: 'RECOVERED'
  },
  {
    id: 'pay_live_015',
    amount: 11000,
    paymentMethod: 'Card',
    rootCause: 'Insufficient funds',
    recoveryProbability: 15,
    recommendedAction: 'Notify customer',
    branch: 'NOTIFY',
    isBlockedByRisk: false,
    outcomeStatus: 'NOT_RECOVERED'
  },
  {
    id: 'pay_live_016',
    amount: 3800,
    paymentMethod: 'UPI',
    rootCause: 'Issuer decline',
    recoveryProbability: 40,
    recommendedAction: 'Suggest Card',
    branch: 'ALTERNATIVE',
    isBlockedByRisk: false,
    outcomeStatus: 'SCHEDULED'
  },
  {
    id: 'pay_live_017',
    amount: 9200,
    paymentMethod: 'Card',
    rootCause: 'Network timeout',
    recoveryProbability: 86,
    recommendedAction: 'Retry immediately',
    branch: 'RETRY',
    isBlockedByRisk: false,
    outcomeStatus: 'RECOVERED'
  },
  {
    id: 'pay_live_018',
    amount: 45000,
    paymentMethod: 'Netbanking',
    rootCause: 'Risk block',
    recoveryProbability: 0,
    recommendedAction: 'Block',
    branch: 'ALTERNATIVE',
    isBlockedByRisk: true,
    outcomeStatus: 'BLOCKED'
  },
  {
    id: 'pay_live_019',
    amount: 2700,
    paymentMethod: 'UPI',
    rootCause: 'Bank timeout',
    recoveryProbability: 93,
    recommendedAction: 'Retry in 5m',
    branch: 'RETRY',
    isBlockedByRisk: false,
    outcomeStatus: 'RECOVERED'
  },
  {
    id: 'pay_live_020',
    amount: 16500,
    paymentMethod: 'Card',
    rootCause: 'Insufficient funds',
    recoveryProbability: 20,
    recommendedAction: 'Notify customer',
    branch: 'NOTIFY',
    isBlockedByRisk: false,
    outcomeStatus: 'NOT_RECOVERED'
  }
];
