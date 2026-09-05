import React from 'react';
import type { PipelineEvent } from '../../types/pipeline';

export const PipelineBranch: React.FC<{ activeEvents: PipelineEvent[] }> = ({ activeEvents }) => {
  const activeEvent = activeEvents.find(e => e.currentStage === 'BRANCH');
  const activeBranch = activeEvent?.branch;

  return (
    <div className="decision-branch-container">
      <div className="node-id" style={{ background: 'var(--ink)', padding: '0 8px', zIndex: 10 }}>06 DECISION</div>
      
      <div className="branch-connector-horizontal"></div>
      
      <div className="branch-row">
        
        {/* RETRY */}
        <div className={`branch-node ${activeBranch === 'RETRY' ? 'active-retry' : ''}`}>
          RETRY
        </div>

        {/* NOTIFY */}
        <div className={`branch-node ${activeBranch === 'NOTIFY' ? 'active-notify' : ''}`}>
          NOTIFY
        </div>

        {/* ALTERNATIVE */}
        <div className={`branch-node ${activeBranch === 'ALTERNATIVE' ? 'active-alt' : ''}`}>
          ALTERNATIVE
        </div>

      </div>

      <div style={{ position: 'relative', width: '320px', height: '32px', display: 'flex', justifyContent: 'center' }}>
         <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '1px', backgroundColor: 'var(--border)' }} className="branch-connector-horizontal"></div>
         <div style={{ width: '1px', height: '100%', backgroundColor: 'var(--border)' }}></div>
      </div>
    </div>
  );
};
