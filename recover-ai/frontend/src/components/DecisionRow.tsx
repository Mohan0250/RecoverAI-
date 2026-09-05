import React, { useState } from 'react';
import type { PaymentEvent } from '../types/recovery';
import gsap from 'gsap';

export const DecisionRow: React.FC<{ payment: PaymentEvent }> = ({ payment }) => {
  const [expanded, setExpanded] = useState(false);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'processing': return 'text-recovered';
      case 'notified': return 'text-blue-400';
      case 'blocked': return 'text-blocked';
      default: return 'text-muted';
    }
  };

  const toggleExpand = () => {
    setExpanded(!expanded);
  };

  return (
    <div className={`border-b border-subtle transition-colors ${expanded ? 'bg-surface-hover' : 'hover:bg-surface-hover'}`}>
      <div 
        className="grid grid-cols-6 gap-4 p-4 cursor-pointer items-center text-sm"
        onClick={toggleExpand}
      >
        <div className="font-mono text-muted">{payment.payment_id}</div>
        <div className="text-white">{payment.root_cause}</div>
        <div className="text-white font-medium">{payment.action}</div>
        <div className="text-muted">{payment.agent}</div>
        <div className="font-mono text-white">₹{payment.amount.toLocaleString()}</div>
        <div className={`font-mono text-xs uppercase ${getStatusColor(payment.status)}`}>{payment.status}</div>
      </div>

      {/* Expandable Reasoning Trace */}
      {expanded && (
        <div className="p-6 bg-[#1A1A14] border-t border-subtle border-dashed m-2 rounded">
          <div className="flex justify-between items-end mb-6 border-b border-subtle pb-4">
            <div>
              <div className="text-[10px] uppercase tracking-widest text-muted font-semibold mb-1">PAYMENT</div>
              <div className="font-mono text-lg text-white">{payment.payment_id}</div>
            </div>
            <div className="text-right">
              <div className="font-mono text-xl text-white mb-1">₹{payment.amount.toLocaleString()}</div>
              <div className="text-sm text-at-risk">{payment.root_cause}</div>
            </div>
          </div>

          <div className="text-[10px] uppercase tracking-widest text-muted font-semibold mb-6">REASONING TRACE</div>
          
          <div className="space-y-6">
            {payment.reasoning_trace.map((step, idx) => (
              <div key={idx} className="flex gap-6">
                <div className="font-mono text-muted text-xs">
                  {String(idx + 1).padStart(2, '0')}
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-sm text-white mb-2">{step.agent}</div>
                  <div className="grid grid-cols-[100px_1fr] gap-4 text-sm mb-2">
                    <div className="text-muted">Output:</div>
                    <div className="text-white font-medium">{step.output}</div>
                  </div>
                  <div className="grid grid-cols-[100px_1fr] gap-4 text-sm mb-2">
                    <div className="text-muted">Reasoning:</div>
                    <div className="text-muted leading-relaxed">{step.reasoning}</div>
                  </div>
                  <div className="font-mono text-[10px] text-muted mt-2">
                    {new Date(step.timestamp).toLocaleTimeString([], { hour12: false })}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 pt-6 border-t border-subtle flex gap-4">
            <button className="px-4 py-2 border border-subtle bg-surface hover:bg-surface-hover text-white text-sm font-medium rounded transition-colors">
              Execute recovery
            </button>
            <button className="px-4 py-2 border border-at-risk/50 text-at-risk hover:bg-at-risk/10 text-sm font-medium rounded transition-colors">
              Override decision
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
