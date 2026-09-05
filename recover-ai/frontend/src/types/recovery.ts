export type PaymentStatus = 'failed' | 'processing' | 'recovered' | 'blocked' | 'notified';

export type RootCause = 
  | 'Bank timeout'
  | 'Insufficient funds'
  | 'Expired card'
  | 'Risk block'
  | 'Network timeout'
  | 'Issuer decline'
  | 'Unknown';

export type AgentAction = 
  | 'Retry immediately'
  | 'Retry in 5 min'
  | 'Retry in 1 hour'
  | 'Notify customer'
  | 'Suggest alternate method'
  | 'Blocked'
  | 'Escalate';

export interface ReasoningStep {
  agent: string;
  output: string;
  reasoning: string;
  timestamp: string;
}

export interface PaymentEvent {
  payment_id: string;
  root_cause: RootCause;
  action: AgentAction;
  agent: string;
  amount: number;
  status: PaymentStatus;
  payment_method: string;
  attempts: number;
  recovery_probability: number;
  date: string;
  reasoning_trace: ReasoningStep[];
}

export interface BatchMetrics {
  totalPayments: number;
  attempted: number;
  recovered: number;
  notRecovered: number;
  revenueRecovered: number;
  revenueAtRisk: number;
  recoveryRate: number;
  blockedByRisk: number;
  stoppedByLimit: number;
}
