import { Router } from 'express';
import Payment from '../models/Payment';

const router = Router();

router.get('/', async (req, res) => {
  try {
    /**
     * METRIC DEFINITIONS
     * recovered     : RECOVERED status only.
     * blocked       : BLOCKED status only (Risk Guard veto or agent hard-block).
     * unrecovered   : All non-recovered, non-blocked payments (NOTIFIED, SCHEDULED, UNRECOVERED, PROCESSING).
     *                 = total - recovered - blocked. Never double-counted.
     * recoveryRate  : (recovered / total) * 100.
     */
    const pipeline = [
      {
        $group: {
          _id: null,
          totalFailed:     { $sum: 1 },
          amountAtRisk:    { $sum: '$amount' },
          totalRecovered:  { $sum: { $cond: [{ $eq: ['$status', 'RECOVERED'] }, 1, 0] } },
          amountRecovered: { $sum: { $cond: [{ $eq: ['$status', 'RECOVERED'] }, '$amount', 0] } },
          totalBlocked:    { $sum: { $cond: [{ $eq: ['$status', 'BLOCKED']   }, 1, 0] } },
        }
      }
    ];

    const result = await Payment.aggregate(pipeline);
    
    if (result.length === 0) {
      return res.json({
        totalFailed: 0, totalRecoverable: 0, totalRecovered: 0,
        totalBlocked: 0, totalUnrecovered: 0,
        amountAtRisk: 0, amountRecovered: 0,
        recoveryRate: 0, recoveredPaymentCount: 0
      });
    }

    const data = result[0];
    // Invariant: totalRecovered + totalBlocked + totalUnrecovered === totalFailed
    const totalUnrecovered = data.totalFailed - data.totalRecovered - data.totalBlocked;
    const recoveryRate = data.totalFailed > 0
      ? Math.round((data.totalRecovered / data.totalFailed) * 100)
      : 0;

    res.json({
      totalFailed:          data.totalFailed,
      totalRecoverable:     data.totalFailed,
      totalRecovered:       data.totalRecovered,
      totalBlocked:         data.totalBlocked,
      totalUnrecovered,
      amountAtRisk:         data.amountAtRisk,
      amountRecovered:      data.amountRecovered,
      recoveryRate,
      recoveredPaymentCount: data.totalRecovered
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
