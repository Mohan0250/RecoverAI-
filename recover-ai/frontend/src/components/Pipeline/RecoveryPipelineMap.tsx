import React, { useEffect, useRef } from 'react';
import { useRecoveryEventSimulator } from '../../hooks/useRecoveryEventSimulator';
import { PipelineNode } from './PipelineNode';
import { AgentDecisionNode } from './AgentDecisionNode';
import { RiskGuardNode } from './RiskGuardNode';
import { PipelineBranch } from './PipelineBranch';
import { PipelineEventToken } from './PipelineEventToken';
import { animateTokenMovement } from '../../animations/recoveryPipeline';

export const RecoveryPipelineMap: React.FC = () => {
  const { activeEvents } = useRecoveryEventSimulator(true);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    activeEvents.forEach(evt => {
      // Map stages to exact Y pixel offsets in the connecting lane above the nodes
      // Each node container is 120px tall (90px node + 30px gap)
      // We want the token to rest on the connector gap (-30px above the node top)
      const stageOffsets: Record<string, number> = {
        'WEBHOOK': 0, // Starts above webhook
        'CLASSIFIER': 120, // Above classifier
        'PREDICTOR': 240, // Above predictor
        'AGENT': 360,     // Above agent
        'RISK_GUARD': 480, // Above risk guard
        'BRANCH': 600,    // Above decision
        'OUTCOME': 720,   // Above outcome
        'DASHBOARD': 840  // Above dashboard
      };

      const targetY = stageOffsets[evt.currentStage] || 0;
      animateTokenMovement(`token-${evt.id}`, targetY);
    });
  }, [activeEvents]);

  const primaryEvent = activeEvents[0];

  return (
    <section className="pipeline-section" ref={containerRef}>
      
      {/* Live State Status Line */}
      <div style={{ position: 'relative', zIndex: 20, backgroundColor: 'var(--ink)', border: '1px solid var(--border)', padding: '8px 16px', borderRadius: '4px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px', fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--muted)' }}>
        <span style={{ color: 'var(--gold)' }}>LIVE EVENT</span>
        {primaryEvent ? (
          <>
            <span style={{ color: 'var(--border-focus)' }}>→</span>
            <span style={{ color: 'var(--text)' }}>{primaryEvent.id}</span>
            <span style={{ color: 'var(--border-focus)' }}>→</span>
            <span>{primaryEvent.rootCause}</span>
            <span style={{ color: 'var(--border-focus)' }}>→</span>
            <span>{primaryEvent.recoveryProbability}% RECOVERY</span>
            <span style={{ color: 'var(--border-focus)' }}>→</span>
            <span style={{ color: 'var(--text)' }}>{primaryEvent.currentStage}</span>
          </>
        ) : (
          <>
            <span style={{ color: 'var(--border-focus)' }}>→</span>
            <span>AWAITING NEXT EVENT</span>
          </>
        )}
      </div>

      {/* Background connecting spine */}
      <div className="pipeline-spine"></div>

      {/* Render tokens */}
      {activeEvents.map(evt => (
        <PipelineEventToken key={evt.id} event={evt} />
      ))}

      <div className="pipeline-node-container">
        <PipelineNode 
          stageId="WEBHOOK" 
          title="WEBHOOK & DATA INGESTION" 
          description="Payment event received"
          activeEvents={activeEvents}
        >
          <div className="node-value">128 EVENTS</div>
        </PipelineNode>
      </div>

      <div className="pipeline-node-container">
        <PipelineNode 
          stageId="CLASSIFIER" 
          title="FAILURE CLASSIFIER" 
          description="Tags the real root cause"
          activeEvents={activeEvents}
        >
          <div className="node-value highlight">BANK TIMEOUT</div>
        </PipelineNode>
      </div>

      <div className="pipeline-node-container">
        <PipelineNode 
          stageId="PREDICTOR" 
          title="RECOVERY PREDICTOR" 
          description="Scores odds of recovery"
          activeEvents={activeEvents}
        >
          <div className="node-value highlight">91% PROBABILITY</div>
        </PipelineNode>
      </div>

      <div className="pipeline-node-container">
        <AgentDecisionNode activeEvents={activeEvents} />
      </div>

      <div className="pipeline-node-container">
        <RiskGuardNode activeEvents={activeEvents} />
      </div>

      <PipelineBranch activeEvents={activeEvents} />

      <div className="pipeline-node-container">
        <PipelineNode 
          stageId="OUTCOME" 
          title="OUTCOME AND FEEDBACK" 
          description="Results update intelligence"
          activeEvents={activeEvents}
        >
          {primaryEvent?.currentStage === 'OUTCOME' && (
             <div className={`node-value ${primaryEvent.outcomeStatus === 'RECOVERED' ? 'success' : 'danger'}`}>
               {primaryEvent.outcomeStatus === 'RECOVERED' ? `₹${primaryEvent.amount.toLocaleString()} RECOVERED` : primaryEvent.outcomeStatus.replace('_', ' ')}
             </div>
          )}
        </PipelineNode>
      </div>

      <div className="pipeline-node-container">
        <PipelineNode 
          stageId="DASHBOARD" 
          title="MERCHANT DASHBOARD" 
          description="Shows what recovered"
          activeEvents={activeEvents}
        >
          <div className="node-value success">₹2,499 RECOVERED</div>
        </PipelineNode>
      </div>

    </section>
  );
};
