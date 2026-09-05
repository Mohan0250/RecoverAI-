import { Router } from 'express';
import Payment from '../models/Payment';
import AuditEvent from '../models/AuditEvent';
import { processPayment } from '../services/RecoveryEngine';

const router = Router();

router.post('/', async (req, res) => {
  try {
    const payment = await processPayment(req.body);
    res.status(201).json(payment);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    
    const payments = await Payment.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip((page - 1) * limit);
      
    const total = await Payment.countDocuments();
    
    res.json({
      payments,
      total,
      page,
      pages: Math.ceil(total / limit)
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:paymentId', async (req, res) => {
  try {
    const payment = await Payment.findOne({ paymentId: req.params.paymentId });
    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' });
    }
    const auditTrace = await AuditEvent.find({ paymentId: req.params.paymentId }).sort({ timestamp: 1 });
    res.json({ payment, auditTrace });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
