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
      // Map stages to approximate Y pixel offsets inside the container
      const stageOffsets: Record<string, number> = {
        'WEBHOOK': 0,
        'CLASSIFIER': 130,
        'PREDICTOR': 260,
        'AGENT': 390,
        'RISK_GUARD': 550,
        'BRANCH': 680,
        'OUTCOME': 800,
        'DASHBOARD': 950
      };

      const targetY = stageOffsets[evt.currentStage] || 0;
      animateTokenMovement(`token-${evt.id}`, targetY);
    });
  }, [activeEvents]);

  return (
    <section className="pipeline-section" ref={containerRef}>
      <h3 className="panel-header" style={{ alignSelf: 'flex-start', marginBottom: 0 }}>LIVE RECOVERY PIPELINE</h3>
      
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
        />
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
