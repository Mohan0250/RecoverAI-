import React, { useState, useEffect } from 'react';
import { animateNodeActivation } from '../../animations/recoveryPipeline';
import type { PipelineEvent, PipelineStage } from '../../types/pipeline';

interface PipelineNodeProps {
  stageId: PipelineStage;
  title: string;
  description: string;
  activeEvents: PipelineEvent[];
  children?: React.ReactNode;
}

export const PipelineNode: React.FC<PipelineNodeProps> = ({ stageId, title, description, activeEvents, children }) => {
  const [expanded, setExpanded] = useState(false);
  const activeEventForThisStage = activeEvents.find(e => e.currentStage === stageId);
  const isActive = !!activeEventForThisStage;
  const nodeId = `node-${stageId.toLowerCase()}`;

  // Default stage logic (mapping IDs to human readable numbers)
  const stageMap: Record<string, string> = {
    'WEBHOOK': '01',
    'CLASSIFIER': '02',
    'PREDICTOR': '03',
    'OUTCOME': '07',
    'DASHBOARD': '08'
  };

  useEffect(() => {
    animateNodeActivation(nodeId, isActive);
  }, [isActive, nodeId]);

  return (
    <div 
      id={nodeId}
      className={`pipeline-node ${isActive ? 'active' : ''}`}
      onClick={() => setExpanded(!expanded)}
    >
      <div className="node-junction-top"></div>
      <div className="node-junction-bottom"></div>

      <div className="node-id">{stageMap[stageId]}</div>
      <h3 className="node-title">{title}</h3>
      <p className="node-desc">{description}</p>
      
      {children}
    </div>
  );
};
