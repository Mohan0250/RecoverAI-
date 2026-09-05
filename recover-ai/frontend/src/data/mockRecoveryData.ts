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

const generateMockData = (): PaymentEvent[] => {
  const data: PaymentEvent[] = [];
  const causes = ['Bank timeout', 'Insufficient funds', 'Issuer decline', 'Risk block', 'Network timeout'];
  const methods = ['UPI', 'Card', 'Netbanking'];
  
  for (let i = 1; i <= 20; i++) {
    const isRiskBlocked = i === 3 || i === 8 || i === 15;
    const isNotify = i === 2 || i === 12;
    const isAlternative = i === 9;
    
    let outcomeStatus: string = 'recovered';
    let cause = causes[i % causes.length];
    let action = 'Retry in 5 min';

    if (isRiskBlocked) {
      outcomeStatus = 'blocked';
      cause = 'Risk block';
      action = 'Blocked';
    } else if (isNotify) {
      cause = 'Insufficient funds';
      action = 'Notify customer';
      outcomeStatus = 'notified';
    } else if (isAlternative) {
      cause = 'Issuer decline';
      action = 'Suggest alternate method';
      outcomeStatus = 'scheduled';
    } else {
       if (i % 4 === 0) {
         outcomeStatus = 'failed';
       } else if (i === 1) {
         outcomeStatus = 'processing';
       } else {
         outcomeStatus = 'recovered';
       }
    }

    const timestamp = timeMinus(i * 12);

    data.push({
      payment_id: `pay_demo_${String(i).padStart(3, '0')}`,
      root_cause: cause as any,
      action: action as any,
      agent: 'AI Recovery Agent',
      amount: Math.floor(Math.random() * 25000) + 1500,
      status: outcomeStatus as any,
      payment_method: methods[i % methods.length],
      attempts: isRiskBlocked ? 1 : i % 4 === 0 ? 3 : (i % 2) + 1,
      recovery_probability: isRiskBlocked ? 0 : Math.floor(Math.random() * 60) + 30,
      date: timestamp,
      reasoning_trace: [
        {
          agent: 'WEBHOOK',
          output: 'Payment event received.',
          reasoning: 'Incoming webhook triggered by failure.',
          timestamp: timeMinus(i * 12 + 5)
        },
        {
          agent: 'FAILURE CLASSIFIER',
          output: cause,
          reasoning: 'Classification confidence: HIGH.',
          timestamp: timeMinus(i * 12 + 4)
        },
        {
          agent: 'RECOVERY PREDICTOR',
          output: `${isRiskBlocked ? 0 : Math.floor(Math.random() * 60) + 30}% recovery probability`,
          reasoning: 'Model evaluated payment history and failure transience.',
          timestamp: timeMinus(i * 12 + 3)
        },
        {
          agent: 'AI RECOVERY AGENT',
          output: action,
          reasoning: 'Optimal predicted path identified.',
          timestamp: timeMinus(i * 12 + 2)
        },
        {
          agent: 'RISK GUARD',
          output: isRiskBlocked ? 'VETOED' : 'APPROVED',
          reasoning: isRiskBlocked ? 'Transaction flagged by internal risk engine.' : 'Retry count remains below configured ceiling.',
          timestamp: timeMinus(i * 12 + 1)
        },
        {
          agent: 'OUTCOME',
          output: String(outcomeStatus).toUpperCase(),
          reasoning: 'Final state reached.',
          timestamp
        }
      ]
    });
  }
  return data;
};

export const mockLedgerData: PaymentEvent[] = generateMockData();

export const mockChartData = [
  { day: 'Mon', recovered: 42000, lost: 15000 },
  { day: 'Tue', recovered: 51000, lost: 12000 },
  { day: 'Wed', recovered: 39000, lost: 18000 },
  { day: 'Thu', recovered: 62000, lost: 9000 },
  { day: 'Fri', recovered: 58000, lost: 11000 },
  { day: 'Sat', recovered: 31000, lost: 7000 },
  { day: 'Sun', recovered: 45000, lost: 14000 },
];
