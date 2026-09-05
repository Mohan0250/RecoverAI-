import React from 'react';
import type { PipelineEvent } from '../../types/pipeline';

export const PipelineEventToken: React.FC<{ event: PipelineEvent }> = ({ event }) => {
  const isFinished = event.currentStage === 'DASHBOARD' || event.currentStage === 'OUTCOME';
  const isRecovered = event.outcomeStatus === 'RECOVERED';
  
  return (
    <div 
      id={`token-${event.id}`}
      className="event-token"
      style={{ transition: 'all 0.7s ease-in-out' }}
    >
      <div className="token-card" style={{ borderColor: isFinished ? (isRecovered ? 'var(--sage)' : 'var(--rust)') : 'var(--gold)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
          <span className="token-id">{event.id}</span>
          {isFinished && (
            <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: isRecovered ? 'var(--sage)' : 'var(--rust)' }}></div>
          )}
        </div>
        <span className="token-amount">₹{event.amount.toLocaleString()}</span>
        <span className="token-cause">{event.rootCause}</span>
      </div>
      <div style={{ width: '1px', height: '32px', background: 'linear-gradient(to bottom, var(--gold) 0%, transparent 100%)', opacity: 0.5, marginTop: '4px' }}></div>
    </div>
  );
};
