import type { PaymentEvent, BatchMetrics } from '../types/recovery';

const now = new Date();
const timeMinus = (minutes: number) => new Date(now.getTime() - minutes * 60000).toISOString();

export const mockRecoveryBatch: BatchMetrics = {
  totalPayments: 128,
  attempted: 103,
  recovered: 71,
  notRecovered: 32,
  revenueRecovered: 176420,
  revenueAtRisk: 63946,
  recoveryRate: 68.9,
  blockedByRisk: 12,
  stoppedByLimit: 8
};

export const mockLedgerData: PaymentEvent[] = [
  {
    payment_id: 'pay_demo_001',
    root_cause: 'Bank timeout',
    action: 'Retry in 5 min',
    agent: 'Recovery Agent',
    amount: 2499,
    status: 'processing',
    payment_method: 'UPI',
    attempts: 1,
    recovery_probability: 91,
    date: timeMinus(2),
    reasoning_trace: [
      {
        agent: 'Failure Classifier',
        output: 'Temporary bank-side timeout',
        reasoning: 'Bank response exceeded the expected processing window.',
        timestamp: timeMinus(2)
      },
      {
        agent: 'Recovery Predictor',
        output: '91% recovery probability',
        reasoning: 'Similar temporary failures recovered successfully after delayed retry.',
        timestamp: timeMinus(2)
      },
      {
        agent: 'Recovery Agent',
        output: 'Retry after 5 minutes',
        reasoning: 'Immediate retry could create unnecessary retry pressure.',
        timestamp: timeMinus(2)
      },
      {
        agent: 'Risk Guard',
        output: 'Approved',
        reasoning: 'Retry count remains below configured ceiling.',
        timestamp: timeMinus(2)
      }
    ]
  },
  {
    payment_id: 'pay_demo_002',
    root_cause: 'Insufficient funds',
    action: 'Notify customer',
    agent: 'Recovery Agent',
    amount: 14999,
    status: 'notified',
    payment_method: 'Card',
    attempts: 2,
    recovery_probability: 22,
    date: timeMinus(45),
    reasoning_trace: [
      {
        agent: 'Failure Classifier',
        output: 'Insufficient funds',
        reasoning: 'Issuer declined due to insufficient funds.',
        timestamp: timeMinus(45)
      },
      {
        agent: 'Recovery Predictor',
        output: '22% recovery probability',
        reasoning: 'Automatic retries for insufficient funds rarely succeed immediately without customer action.',
        timestamp: timeMinus(45)
      },
      {
        agent: 'Recovery Agent',
        output: 'Notify customer',
        reasoning: 'Customer must be alerted to transfer funds or use an alternate method.',
        timestamp: timeMinus(45)
      },
      {
        agent: 'Risk Guard',
        output: 'Approved',
        reasoning: 'Notification is a safe communication action.',
        timestamp: timeMinus(45)
      }
    ]
  },
  {
    payment_id: 'pay_demo_003',
    root_cause: 'Risk block',
    action: 'Blocked',
    agent: 'Risk Guard',
    amount: 45000,
    status: 'blocked',
    payment_method: 'Card',
    attempts: 1,
    recovery_probability: 0,
    date: timeMinus(120),
    reasoning_trace: [
      {
        agent: 'Failure Classifier',
        output: 'Risk block',
        reasoning: 'Transaction flagged by internal risk engine.',
        timestamp: timeMinus(120)
      },
      {
        agent: 'Recovery Predictor',
        output: '0% recovery probability',
        reasoning: 'Transactions flagged by risk are ineligible for automated recovery.',
        timestamp: timeMinus(120)
      },
      {
        agent: 'Recovery Agent',
        output: 'Escalate',
        reasoning: 'Requires manual review by risk team.',
        timestamp: timeMinus(120)
      },
      {
        agent: 'Risk Guard',
        output: 'Blocked',
        reasoning: 'High value transaction triggered strict halt rules.',
        timestamp: timeMinus(120)
      }
    ]
  }
];

export const mockChartData = [
  { day: 'Mon', recovered: 42000, lost: 15000 },
  { day: 'Tue', recovered: 51000, lost: 12000 },
  { day: 'Wed', recovered: 39000, lost: 18000 },
  { day: 'Thu', recovered: 62000, lost: 9000 },
  { day: 'Fri', recovered: 58000, lost: 11000 },
  { day: 'Sat', recovered: 31000, lost: 7000 },
  { day: 'Sun', recovered: 45000, lost: 14000 },
];
