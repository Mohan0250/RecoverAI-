import express from 'express';
import cors from 'cors';
import paymentRoutes from './routes/paymentRoutes';
import recoveryRoutes from './routes/recoveryRoutes';
import metricsRoutes from './routes/metricsRoutes';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/payments', paymentRoutes);
app.use('/api/recovery', recoveryRoutes);
app.use('/api/metrics', metricsRoutes);

export default app;
