export interface PaymentEvent {
  id: string;
  customerId: string;
  amount: number;
  currency: string;
  paymentMethod: 'card' | 'upi' | 'netbanking' | 'wallet';
  bank?: string;
  status: 'failed' | 'recovered' | 'processing';
  failureCode: string;
  failureReason: string;
  failureCategory: 'insufficient_funds' | 'bank_timeout' | 'network_timeout' | 'otp_failure' | 'expired_card' | 'issuer_decline' | 'risk_block' | 'other';
  attempts: number;
  timestamp: string;
  recoveryProbability?: number;
  recommendedAction?: string;
  explanation?: string;
}

export const mockFailedPayments: PaymentEvent[] = [
  {
    id: 'pay_H9M1xD8sKkL3pT',
    customerId: 'cust_G8X9yZ',
    amount: 14999,
    currency: 'INR',
    paymentMethod: 'card',
    bank: 'HDFC',
    status: 'failed',
    failureCode: 'insufficient_funds',
    failureReason: 'Customer account has insufficient funds',
    failureCategory: 'insufficient_funds',
    attempts: 1,
    timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    recoveryProbability: 78,
    recommendedAction: 'Customer reminder',
    explanation: 'High probability of success if customer is notified to transfer funds. Await manual customer action.'
  },
  {
    id: 'pay_J2N4wF5mPlQ9rX',
    customerId: 'cust_B4N2mM',
    amount: 2499,
    currency: 'INR',
    paymentMethod: 'upi',
    status: 'failed',
    failureCode: 'bank_timeout',
    failureReason: 'NPCI or Bank servers took too long to respond',
    failureCategory: 'bank_timeout',
    attempts: 2,
    timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    recoveryProbability: 91,
    recommendedAction: 'Retry after 5 min',
    explanation: 'The failure resembles a temporary bank-side timeout. Repeated immediate retries may reduce the probability of success.'
  },
  {
    id: 'pay_L5P8tH2kQwV1nM',
    customerId: 'cust_V7C3xK',
    amount: 899,
    currency: 'INR',
    paymentMethod: 'netbanking',
    bank: 'SBI',
    status: 'failed',
    failureCode: 'issuer_decline',
    failureReason: 'Transaction declined by the issuer bank',
    failureCategory: 'issuer_decline',
    attempts: 1,
    timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(), // 45 mins ago
  },
  {
    id: 'pay_M8R2cY4qZsT6pW',
    customerId: 'cust_N1L9jH',
    amount: 45000,
    currency: 'INR',
    paymentMethod: 'card',
    bank: 'ICICI',
    status: 'failed',
    failureCode: 'risk_block',
    failureReason: 'Transaction blocked by risk filters',
    failureCategory: 'risk_block',
    attempts: 1,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
  },
  {
    id: 'pay_K3T6nV9mXyR4bC',
    customerId: 'cust_M2P8qF',
    amount: 549,
    currency: 'INR',
    paymentMethod: 'upi',
    status: 'failed',
    failureCode: 'network_timeout',
    failureReason: 'UPI Network timeout during authorization',
    failureCategory: 'network_timeout',
    attempts: 3,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(), // 3 hours ago
  }
];

export const dashboardMetrics = {
  totalFailedRevenue: 63946,
  revenueAtRisk: 63946,
  potentialRecoverable: 18397,
  revenueRecovered: 124500,
  recoveryRate: 68.4,
  failedCount: 142,
  averageRecoveryProbability: 72
};
