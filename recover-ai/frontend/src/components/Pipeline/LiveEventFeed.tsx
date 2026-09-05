import React from 'react';
import type { PipelineEvent } from '../../types/pipeline';

export const LiveEventFeed: React.FC<{ events: PipelineEvent[] }> = ({ events }) => {
  // Sort events by start time descending, take top 8
  const feedEvents = [...events].sort((a, b) => b.startTime - a.startTime).slice(0, 8);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="event-feed">
        {feedEvents.map(evt => (
          <div key={evt.id} className="feed-item">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <span className="feed-time">{new Date(evt.startTime).toLocaleTimeString([], { hour12: false })}</span>
              <span className="feed-id">{evt.id}</span>
            </div>
            
            <div className="feed-desc">
              <span style={{ color: 'var(--text)' }}>
                {evt.currentStage === 'CLASSIFIER' && `${evt.rootCause} classified`}
                {evt.currentStage === 'PREDICTOR' && `${evt.recoveryProbability}% recovery probability`}
                {evt.currentStage === 'AGENT' && evt.recommendedAction}
                {evt.currentStage === 'RISK_GUARD' && `Risk Guard: ${evt.isBlockedByRisk ? 'BLOCKED' : 'APPROVED'}`}
                {evt.currentStage === 'OUTCOME' && evt.outcomeStatus.replace('_', ' ')}
                {evt.currentStage === 'WEBHOOK' && 'Event ingested'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
