import type { ProcessedPayment } from './types';

export interface GlobalMetrics {
  totalPayments: number;
  attempted: number;
  recoveredCount: number;
  notRecovered: number;
  stoppedByLimit: number;
  revenueAtRisk: number;
  totalRecoveredAmount: number;
  recoveryRate: number;
}

export const computeMetrics = (
  processedEvents: ProcessedPayment[],
  initialRevenueAtRisk = 0,
  initialTotalRecovered = 0
): GlobalMetrics => {
  let attempted = 0;
  let recoveredCount = 0;
  let notRecovered = 0;
  let stoppedByLimit = 0;
  let totalRecoveredAmount = initialTotalRecovered;
  let revenueAtRisk = initialRevenueAtRisk;

  processedEvents.forEach(evt => {
    attempted++;
    revenueAtRisk += evt.payment.amount;

    if (evt.outcome.status === 'RECOVERED') {
      recoveredCount++;
      totalRecoveredAmount += evt.payment.amount;
    } else if (evt.outcome.status === 'BLOCKED') {
      stoppedByLimit++;
      notRecovered++;
    } else {
      notRecovered++;
    }
  });

  const recoveryRate = attempted > 0 ? Math.round((recoveredCount / attempted) * 100) : 0;

  return {
    totalPayments: processedEvents.length,
    attempted,
    recoveredCount,
    notRecovered,
    stoppedByLimit,
    revenueAtRisk,
    totalRecoveredAmount,
    recoveryRate
  };
};
