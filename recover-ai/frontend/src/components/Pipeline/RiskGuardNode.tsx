import React, { useEffect } from 'react';
import { animateNodeActivation } from '../../animations/recoveryPipeline';
import type { PipelineEvent } from '../../types/pipeline';

export const RiskGuardNode: React.FC<{ activeEvents: PipelineEvent[] }> = ({ activeEvents }) => {
  const activeEvent = activeEvents.find(e => e.currentStage === 'RISK_GUARD');
  const isActive = !!activeEvent;
  const isBlocked = activeEvent?.isBlockedByRisk;
  const nodeId = 'node-risk-guard';

  useEffect(() => {
    animateNodeActivation(nodeId, isActive, isBlocked);
  }, [isActive, isBlocked]);

  return (
    <div id={nodeId} className={`pipeline-node ${isActive ? (isBlocked ? 'blocked' : 'active') : ''}`}>
      <div className="node-junction-top"></div>
      <div className="node-junction-bottom"></div>
      
      <div className="node-id">05</div>
      <h3 className="node-title">RISK GUARD</h3>
      <p className="node-desc">Demo Policy Guard</p>

      {isActive && activeEvent && (
        <div style={{ width: '100%', textAlign: 'left', marginTop: '16px', borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '12px' }}>
            <span style={{ color: 'var(--muted)' }}>Decision:</span>
            <span className="td-mono" style={{ color: isBlocked ? 'var(--rust)' : 'var(--sage)', fontWeight: 'bold' }}>
              {isBlocked ? 'BLOCKED' : 'APPROVED'}
            </span>
          </div>
          {isBlocked && (
            <div style={{ fontSize: '10px', color: 'var(--rust)', marginTop: '4px' }}>Maximum retry ceiling reached.</div>
          )}
        </div>
      )}
    </div>
  );
};
