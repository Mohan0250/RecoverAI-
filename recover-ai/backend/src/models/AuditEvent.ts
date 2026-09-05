import mongoose, { Schema, Document } from 'mongoose';

export interface IAuditEvent extends Document {
  paymentId: string;
  stage: string;
  event: string;
  timestamp: Date;
  metadata?: Record<string, any>;
}

const AuditEventSchema: Schema = new Schema({
  paymentId: { type: String, required: true, index: true },
  stage: { 
    type: String, 
    enum: ['WEBHOOK', 'CLASSIFIER', 'PREDICTOR', 'AI_AGENT', 'RISK_GUARD', 'OUTCOME', 'HUMAN_REVIEW'],
    required: true 
  },
  event: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  metadata: { type: Schema.Types.Mixed }
});

export default mongoose.model<IAuditEvent>('AuditEvent', AuditEventSchema);
