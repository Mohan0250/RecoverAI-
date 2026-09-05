import React, { useEffect } from 'react';
import { animateNodeActivation } from '../../animations/recoveryPipeline';
import type { PipelineEvent } from '../../types/pipeline';

export const AgentDecisionNode: React.FC<{ activeEvents: PipelineEvent[] }> = ({ activeEvents }) => {
  const activeEvent = activeEvents.find(e => e.currentStage === 'AGENT');
  const isActive = !!activeEvent;
  const nodeId = 'node-agent';

  useEffect(() => {
    animateNodeActivation(nodeId, isActive);
  }, [isActive]);

  return (
    <div id={nodeId} className={`pipeline-node ${isActive ? 'active' : ''}`} style={{ borderColor: isActive ? 'var(--gold)' : 'var(--border-focus)' }}>
      <div className="node-junction-top"></div>
      <div className="node-junction-bottom"></div>
      
      <div className="node-id">04</div>
      <h3 className="node-title" style={{ color: 'var(--gold)' }}>AI RECOVERY AGENT</h3>

      {isActive && activeEvent ? (
        <div style={{ width: '100%', textAlign: 'left', marginTop: '16px', borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
          <div className="agent-live-indicator">
            <div className="status-dot"></div>
            ANALYZING
          </div>
          
          <div className="agent-data-row" style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            <div className="agent-value-mono" style={{ color: 'var(--muted)' }}>{activeEvent.id}</div>
            <div className="agent-value-mono" style={{ fontSize: '18px', fontWeight: 600 }}>₹{activeEvent.amount.toLocaleString()}</div>
          </div>

          <div className="agent-data-row">
            <div className="agent-label">Recovery probability</div>
            <div className="agent-value-highlight">{activeEvent.recoveryProbability}%</div>
          </div>

          <div className="agent-data-row">
            <div className="agent-label">Recommended action</div>
            <div className="agent-action">{activeEvent.recommendedAction}</div>
          </div>
        </div>
      ) : (
        <p className="node-desc">Chooses the best action</p>
      )}
    </div>
  );
};
