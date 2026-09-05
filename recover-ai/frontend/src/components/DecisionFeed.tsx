import React from 'react';
import { mockLedgerData } from '../data/mockRecoveryData';
import { DecisionRow } from './DecisionRow';

export const DecisionFeed: React.FC = () => {
  return (
    <div className="surface flex flex-col mt-8">
      <div className="p-6 border-b border-subtle">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-muted">Recovery Decisions</h3>
      </div>
      
      {/* Header */}
      <div className="grid grid-cols-6 gap-4 p-4 border-b border-subtle text-[10px] font-semibold uppercase tracking-widest text-muted bg-surface-hover">
        <div>Payment ID</div>
        <div>Root Cause</div>
        <div>Action</div>
        <div>Agent</div>
        <div>Amount</div>
        <div>Status</div>
      </div>

      {/* Feed */}
      <div className="flex flex-col">
        {mockLedgerData.map(payment => (
          <DecisionRow key={payment.payment_id} payment={payment} />
        ))}
      </div>
    </div>
  );
};
