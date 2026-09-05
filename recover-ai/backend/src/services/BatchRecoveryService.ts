import { processPayment } from './RecoveryEngine';
import Payment from '../models/Payment';
import AuditEvent from '../models/AuditEvent';

let isProcessing = false;
let total = 0;
let processed = 0;
let currentPayment: any = null;

const demoSequence = [
  { amount: 9200, method: 'UPI', failureReason: 'E_TIMEOUT', attempts: 0 },
  { amount: 15400, method: 'CARD', failureReason: 'E_FUNDS', attempts: 1 },
  { amount: 3500, method: 'UPI', failureReason: 'E_RISK', attempts: 0 },
  { amount: 48000, method: 'CARD', failureReason: 'E_DECLINE', attempts: 0 },
  { amount: 750, method: 'UPI', failureReason: 'E_TIMEOUT', attempts: 3 },
  { amount: 12000, method: 'CARD', failureReason: 'E_EXPIRED', attempts: 0 },
  { amount: 150000, method: 'UPI', failureReason: 'E_TIMEOUT', attempts: 1 },
  { amount: 5600, method: 'UPI', failureReason: 'E_OTP', attempts: 0 },
  { amount: 9800, method: 'CARD', failureReason: 'E_CONN_RESET', attempts: 0 },
  { amount: 2200, method: 'UPI', failureReason: 'E_BALANCE', attempts: 2 },
  { amount: 31000, method: 'CARD', failureReason: 'E_TIMEOUT', attempts: 0 },
  { amount: 14500, method: 'UPI', failureReason: 'E_RISK', attempts: 1 },
  { amount: 7200, method: 'CARD', failureReason: 'E_FUNDS', attempts: 2 },
  { amount: 89000, method: 'UPI', failureReason: 'E_TIMEOUT', attempts: 3 },
  { amount: 4300, method: 'CARD', failureReason: 'E_DECLINE', attempts: 1 },
  { amount: 21000, method: 'UPI', failureReason: 'E_EXPIRED', attempts: 2 },
  { amount: 5500, method: 'CARD', failureReason: 'E_OTP', attempts: 1 },
  { amount: 11200, method: 'UPI', failureReason: 'E_BANK_UNREACHABLE', attempts: 0 },
  { amount: 6700, method: 'CARD', failureReason: 'E_RISK', attempts: 0 },
  { amount: 33000, method: 'UPI', failureReason: 'E_TIMEOUT', attempts: 2 },
];

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const startBatch = async (count: number) => {
  if (isProcessing) return;
  
  isProcessing = true;
  total = count;
  processed = 0;
  currentPayment = null;

  // Process asynchronously
  (async () => {
    try {
      for (let i = 0; i < count; i++) {
        const demoData = demoSequence[i % demoSequence.length];
        const paymentId = `pay_demo_${String(i + 1).padStart(3, '0')}`;
        
        // Emulate stage delays by storing a partial "currentPayment" state
        currentPayment = {
           id: paymentId,
           amount: demoData.amount,
           rootCause: demoData.failureReason,
           currentStage: 'WEBHOOK'
        };
        
        await sleep(300); // simulate WEBHOOK -> CLASSIFIER
        currentPayment.currentStage = 'CLASSIFIER';
        
        await sleep(300); // simulate CLASSIFIER -> PREDICTOR
        currentPayment.currentStage = 'PREDICTOR';
        
        await sleep(300); // simulate PREDICTOR -> AGENT
        currentPayment.currentStage = 'AGENT';
        
        await sleep(300); // simulate AGENT -> RISK_GUARD
        currentPayment.currentStage = 'RISK_GUARD';
        
        // Execute real engine
        const payment = await processPayment({
          paymentId,
          amount: demoData.amount,
          method: demoData.method,
          failureReason: demoData.failureReason,
          attempts: demoData.attempts
        });

        currentPayment.currentStage = 'OUTCOME';
        currentPayment.recoveryProbability = payment.recoveryProbability;
        currentPayment.recommendedAction = payment.recommendedAction;
        currentPayment.isBlockedByRisk = payment.riskDecision === 'VETOED';
        currentPayment.outcomeStatus = payment.status;

        await sleep(500); // Hold on outcome before moving to next

        processed++;
      }
    } catch (error) {
      console.error('Batch processing error:', error);
    } finally {
      isProcessing = false;
      currentPayment = null;
    }
  })();
};

/**
 * METRIC DEFINITIONS
 * ------------------
 * processed     : Number of payments that have exited the engine (terminal state).
 * recovered     : Payments with status RECOVERED. Recovery was confirmed.
 * blocked       : Payments with status BLOCKED. Risk Guard vetoed or agent hard-blocked.
 * unrecovered   : All other terminal outcomes: NOTIFIED, SCHEDULED, UNRECOVERED, PROCESSING.
 *                 Invariant: recovered + blocked + unrecovered === total processed.
 * notified      : Sub-breakdown of unrecovered. NOTIFY action was taken.
 * scheduled     : Sub-breakdown of unrecovered. Retry was queued but outcome not yet confirmed.
 * amountAtRisk  : Sum of all payment amounts in the batch.
 * amountRecovered: Sum of amounts for RECOVERED payments only.
 * recoveryRate  : (recovered / total) * 100.
 */
export const getBatchStatus = async () => {
  const pipeline = [
    {
      $group: {
        _id: null,
        totalFailed:    { $sum: 1 },
        amountAtRisk:   { $sum: '$amount' },
        recovered:      { $sum: { $cond: [{ $eq: ['$status', 'RECOVERED'] }, 1, 0] } },
        amountRecovered:{ $sum: { $cond: [{ $eq: ['$status', 'RECOVERED'] }, '$amount', 0] } },
        blocked:        { $sum: { $cond: [{ $eq: ['$status', 'BLOCKED']   }, 1, 0] } },
        // Sub-breakdowns of unrecovered (never added separately to the total)
        notified:       { $sum: { $cond: [{ $eq: ['$status', 'NOTIFIED']  }, 1, 0] } },
        scheduled:      { $sum: { $cond: [{ $eq: ['$status', 'SCHEDULED'] }, 1, 0] } },
      }
    }
  ];

  const result = await Payment.aggregate(pipeline);
  const data = result.length > 0 ? result[0] : {
    totalFailed: 0, amountAtRisk: 0, recovered: 0, amountRecovered: 0,
    blocked: 0, notified: 0, scheduled: 0
  };

  // unrecovered = total - recovered - blocked  (exact, no double-counting)
  const unrecovered = data.totalFailed - data.recovered - data.blocked;
  const recoveryRate = data.totalFailed > 0
    ? Math.round((data.recovered / data.totalFailed) * 100)
    : 0;

  const failedPayments = await Payment.find(
    { status: { $in: ['BLOCKED', 'UNRECOVERED', 'NOTIFIED', 'SCHEDULED'] } }
  ).sort({ createdAt: -1 }).limit(10);

  return {
    isProcessing,
    total,
    processed,
    currentPayment,
    recovered:       data.recovered,
    notified:        data.notified,     // sub-breakdown only
    scheduled:       data.scheduled,    // sub-breakdown only
    blocked:         data.blocked,
    unrecovered,                        // derived, never double-counted
    amountAtRisk:    data.amountAtRisk,
    amountRecovered: data.amountRecovered,
    recoveryRate,
    failedPayments
  };
};

export const resetDemo = async () => {
  isProcessing = false;
  total = 0;
  processed = 0;
  currentPayment = null;
  await Payment.deleteMany({ paymentId: { $regex: /^pay_demo_/ } });
  await AuditEvent.deleteMany({ paymentId: { $regex: /^pay_demo_/ } });
};
