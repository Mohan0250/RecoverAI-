import React from 'react';
import type { PipelineEvent } from '../../types/pipeline';

export const PipelineEventToken: React.FC<{ event: PipelineEvent }> = ({ event }) => {
  return (
    <div 
      id={`token-${event.id}`}
      className="event-token"
      style={{ transition: 'all 0.7s ease-in-out' }}
    >
      <div className="token-card">
        <span className="token-id">{event.id}</span>
        <span className="token-amount">₹{event.amount.toLocaleString()}</span>
        <span className="token-cause">{event.rootCause}</span>
      </div>
      <div style={{ width: '1px', height: '32px', background: 'linear-gradient(to bottom, var(--gold) 0%, transparent 100%)', opacity: 0.5, marginTop: '4px' }}></div>
    </div>
  );
};
