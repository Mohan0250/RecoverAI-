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
        <div style={{ width: '100%', textAlign: 'left', marginTop: '16px', borderTop: '1px solid var(--border)', paddingTop: '16px', fontSize: '11px', fontFamily: 'var(--font-mono)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ color: 'var(--muted)' }}>RETRY COUNT</span>
            <span style={{ color: 'var(--text)' }}>{isBlocked ? '3 / 3' : '2 / 3'}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ color: 'var(--muted)' }}>24H WINDOW</span>
            <span style={{ color: 'var(--text)' }}>ACTIVE</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '12px', paddingTop: '12px', borderTop: '1px solid var(--border)' }}>
            <span style={{ color: 'var(--muted)' }}>DECISION</span>
            <span style={{ color: isBlocked ? 'var(--rust)' : 'var(--sage)', fontWeight: 'bold' }}>
              {isBlocked ? 'BLOCKED' : 'APPROVED'}
            </span>
          </div>
          {isBlocked && (
            <div style={{ color: 'var(--rust)', marginTop: '8px', textAlign: 'right' }}>NO FURTHER RETRY</div>
          )}
        </div>
      )}
    </div>
  );
};
