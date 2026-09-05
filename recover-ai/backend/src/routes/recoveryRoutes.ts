import { Router } from 'express';
import Payment from '../models/Payment';
import AuditEvent from '../models/AuditEvent';
import { processPayment } from '../services/RecoveryEngine';

const router = Router();

import { startBatch, getBatchStatus, resetDemo } from '../services/BatchRecoveryService';

router.post('/batch', async (req, res) => {
  try {
    const count = parseInt(req.body.count) || 20;
    startBatch(count); // Start async
    res.json({ message: 'Batch processing started', count });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/batch/status', async (req, res) => {
  try {
    const status = await getBatchStatus();
    res.json(status);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/reset-demo', async (req, res) => {
  try {
    await resetDemo();
    res.json({ message: 'Demo reset successful' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/activity', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 50;
    const activity = await AuditEvent.find()
      .sort({ timestamp: -1 })
      .limit(limit);
    res.json(activity);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/:paymentId/review', async (req, res) => {
  try {
    const { decision, reason } = req.body;
    const payment = await Payment.findOne({ paymentId: req.params.paymentId });
    
    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' });
    }

    const previousDecision = payment.recommendedAction;
    
    await AuditEvent.create({
      paymentId: payment.paymentId,
      stage: 'HUMAN_REVIEW',
      event: 'Decision overridden.',
      metadata: {
        previous: previousDecision,
        new: decision,
        reason: reason
      }
    });

    payment.recommendedAction = decision;
    if (decision === 'NOTIFY') payment.status = 'NOTIFIED';
    if (decision === 'RETRY') payment.status = 'SCHEDULED';
    if (decision === 'BLOCK') payment.status = 'BLOCKED';

    await payment.save();

    res.json(payment);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
