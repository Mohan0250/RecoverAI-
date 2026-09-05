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
          <div style={{ fontWeight: 600, marginBottom: '4px' }}>RETRY</div>
          <div style={{ fontSize: '10px' }}>Retry after 5m</div>
        </div>

        {/* NOTIFY */}
        <div className={`branch-node ${activeBranch === 'NOTIFY' ? 'active-notify' : ''}`}>
          <div style={{ fontWeight: 600, marginBottom: '4px' }}>NOTIFY</div>
          <div style={{ fontSize: '10px' }}>Customer reminder</div>
        </div>

        {/* ALTERNATIVE */}
        <div className={`branch-node ${activeBranch === 'ALTERNATIVE' ? 'active-alt' : ''}`}>
          <div style={{ fontWeight: 600, marginBottom: '4px' }}>ALTERNATE</div>
          <div style={{ fontSize: '10px' }}>Suggest UPI</div>
        </div>

      </div>

      <div style={{ position: 'relative', width: '320px', height: '16px', display: 'flex', justifyContent: 'center', marginTop: '16px' }}>
         <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '1px', backgroundColor: 'var(--border)' }} className="branch-connector-horizontal"></div>
         <div style={{ width: '1px', height: '100%', backgroundColor: 'var(--border)' }}></div>
      </div>
    </div>
  );
};
