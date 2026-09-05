import mongoose, { Schema, Document } from 'mongoose';

export interface IPayment extends Document {
  paymentId: string;
  amount: number;
  currency: string;
  method: string;
  failureReason: string;
  attempts: number;
  maxAttempts: number;
  recoveryProbability: number;
  confidence: string;
  recommendedAction: string;
  riskDecision: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema: Schema = new Schema({
  paymentId: { type: String, required: true, unique: true },
  amount: { type: Number, required: true },
  currency: { type: String, default: 'INR' },
  method: { type: String, required: true },
  failureReason: { type: String, required: true },
  attempts: { type: Number, default: 0 },
  maxAttempts: { type: Number, default: 3 },
  recoveryProbability: { type: Number, default: 0 },
  confidence: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH'], default: 'LOW' },
  recommendedAction: { type: String, enum: ['RETRY', 'NOTIFY', 'ALTERNATIVE_METHOD', 'BLOCK', 'PENDING'], default: 'PENDING' },
  riskDecision: { type: String, enum: ['APPROVED', 'VETOED', 'PENDING'], default: 'PENDING' },
  status: { 
    type: String, 
    enum: ['PROCESSING', 'SCHEDULED', 'NOTIFIED', 'RECOVERED', 'BLOCKED', 'UNRECOVERED'], 
    default: 'PROCESSING' 
  },
}, { timestamps: true });

export default mongoose.model<IPayment>('Payment', PaymentSchema);
