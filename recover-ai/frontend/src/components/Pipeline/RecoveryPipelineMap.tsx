import React, { useRef } from 'react';
import { useSimulation } from '../../context/RecoverySimulationContext';
import { PipelineEventToken } from './PipelineEventToken';


const STAGE_ORDER = ['WEBHOOK', 'CLASSIFIER', 'PREDICTOR', 'AGENT', 'RISK_GUARD', 'BRANCH', 'OUTCOME', 'DASHBOARD'];

const getStatus = (stage: string, current: string) => {
  const c = current === 'DASHBOARD' ? 'OUTCOME' : current;
  const sIdx = STAGE_ORDER.indexOf(stage);
  const cIdx = STAGE_ORDER.indexOf(c);
  if (sIdx < cIdx) return 'COMPLETE';
  if (sIdx === cIdx) return 'PROCESSING';
  return 'WAITING';
};

const NodeBadge: React.FC<{ status: string }> = ({ status }) => {
  if (status === 'COMPLETE') return <div style={{ fontSize: '10px', color: 'var(--sage)', fontWeight: 600, letterSpacing: '0.05em' }}>✓ COMPLETE</div>;
  if (status === 'PROCESSING') return <div style={{ fontSize: '10px', color: 'var(--gold)', fontWeight: 600, letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '4px' }}><div className="status-dot" style={{ width: '6px', height: '6px', margin: 0, backgroundColor: 'var(--gold)' }}></div>PROCESSING</div>;
  return <div style={{ fontSize: '10px', color: 'var(--muted)', fontWeight: 600, letterSpacing: '0.05em' }}>WAITING</div>;
};

export const RecoveryPipelineMap: React.FC = () => {
  const { activeEvents } = useSimulation();
  const containerRef = useRef<HTMLDivElement>(null);

  const activeTx = activeEvents.length > 0 ? activeEvents[activeEvents.length - 1] : null;

  return (
    <div ref={containerRef} style={{ position: 'relative', width: '100%', paddingBottom: '24px' }}>
      
      {/* 1. Linear Main Stages */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
        
        {/* WEBHOOK */}
        <div className="pipeline-node" style={{ width: '100%', maxWidth: '400px', backgroundColor: 'var(--ink)', padding: '16px', border: getStatus('WEBHOOK', activeTx?.currentStage || '') === 'PROCESSING' ? '1px solid var(--gold)' : '1px solid var(--border)', textAlign: 'left', borderRadius: '4px', position: 'relative' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
             <div style={{ fontSize: '11px', color: 'var(--muted)', letterSpacing: '0.1em' }}>01 WEBHOOK & DATA INGESTION</div>
             <NodeBadge status={getStatus('WEBHOOK', activeTx?.currentStage || '')} />
          </div>
          {getStatus('WEBHOOK', activeTx?.currentStage || '') !== 'WAITING' && activeTx && (
            <>
              <div style={{ color: 'var(--text)', fontSize: '13px', marginBottom: '12px' }}>Payment event received</div>
              <div className="td-mono" style={{ fontSize: '13px' }}>{activeTx.id}</div>
              <div className="td-mono" style={{ fontSize: '14px', color: 'var(--text)', marginTop: '4px' }}>₹{activeTx.amount.toLocaleString()}</div>
            </>
          )}
          {activeEvents.filter(e => e.currentStage === 'WEBHOOK').map(evt => (
             <div key={evt.id} style={{ position: 'absolute', right: '-20px', top: '50%', transform: 'translate(100%, -50%)', zIndex: 10 }}>
               <PipelineEventToken event={evt} />
             </div>
          ))}
        </div>
        <div className="pipeline-line" style={{ height: '16px', position: 'relative' }}></div>

        {/* CLASSIFIER */}
        <div className="pipeline-node" style={{ width: '100%', maxWidth: '400px', backgroundColor: 'var(--ink)', padding: '16px', border: getStatus('CLASSIFIER', activeTx?.currentStage || '') === 'PROCESSING' ? '1px solid var(--gold)' : '1px solid var(--border)', textAlign: 'left', borderRadius: '4px', position: 'relative' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
             <div style={{ fontSize: '11px', color: 'var(--muted)', letterSpacing: '0.1em' }}>02 FAILURE CLASSIFIER</div>
             <NodeBadge status={getStatus('CLASSIFIER', activeTx?.currentStage || '')} />
          </div>
          {getStatus('CLASSIFIER', activeTx?.currentStage || '') !== 'WAITING' && activeTx && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--muted)', marginBottom: '4px' }}>Root cause</div>
                  <div style={{ fontSize: '13px', color: 'var(--rust)' }}>{activeTx.rootCause}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '11px', color: 'var(--muted)', marginBottom: '4px' }}>Confidence</div>
                  <div style={{ fontSize: '13px', color: 'var(--sage)' }}>HIGH</div>
                </div>
              </div>
            </>
          )}
          {activeEvents.filter(e => e.currentStage === 'CLASSIFIER').map(evt => (
             <div key={evt.id} style={{ position: 'absolute', right: '-20px', top: '50%', transform: 'translate(100%, -50%)', zIndex: 10 }}>
               <PipelineEventToken event={evt} />
             </div>
          ))}
        </div>
        <div className="pipeline-line" style={{ height: '16px', position: 'relative' }}></div>

        {/* PREDICTOR */}
        <div className="pipeline-node" style={{ width: '100%', maxWidth: '400px', backgroundColor: 'var(--ink)', padding: '16px', border: getStatus('PREDICTOR', activeTx?.currentStage || '') === 'PROCESSING' ? '1px solid var(--gold)' : '1px solid var(--border)', textAlign: 'left', borderRadius: '4px', position: 'relative' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
             <div style={{ fontSize: '11px', color: 'var(--muted)', letterSpacing: '0.1em' }}>03 RECOVERY PREDICTOR</div>
             <NodeBadge status={getStatus('PREDICTOR', activeTx?.currentStage || '')} />
          </div>
          {getStatus('PREDICTOR', activeTx?.currentStage || '') !== 'WAITING' && activeTx && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--muted)', marginBottom: '4px' }}>Recovery probability</div>
                  <div style={{ fontSize: '20px', color: 'var(--gold)', fontFamily: 'var(--font-mono)' }}>{activeTx.recoveryProbability}%</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '11px', color: 'var(--muted)', marginBottom: '4px' }}>Predicted recoverability</div>
                  <div style={{ fontSize: '13px', color: 'var(--text)' }}>HIGH</div>
                </div>
              </div>
            </>
          )}
          {activeEvents.filter(e => e.currentStage === 'PREDICTOR').map(evt => (
             <div key={evt.id} style={{ position: 'absolute', right: '-20px', top: '50%', transform: 'translate(100%, -50%)', zIndex: 10 }}>
               <PipelineEventToken event={evt} />
             </div>
          ))}
        </div>
        <div className="pipeline-line" style={{ height: '16px', position: 'relative' }}></div>

        {/* AGENT */}
        <div className="pipeline-node" style={{ width: '100%', maxWidth: '400px', backgroundColor: 'var(--ink)', padding: '16px', border: getStatus('AGENT', activeTx?.currentStage || '') === 'PROCESSING' ? '1px solid var(--gold)' : '1px solid var(--border)', textAlign: 'left', borderRadius: '4px', position: 'relative' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
             <div style={{ fontSize: '11px', color: 'var(--muted)', letterSpacing: '0.1em' }}>04 AI RECOVERY AGENT</div>
             <NodeBadge status={getStatus('AGENT', activeTx?.currentStage || '')} />
          </div>
          {getStatus('AGENT', activeTx?.currentStage || '') !== 'WAITING' && activeTx && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--muted)', marginBottom: '4px' }}>Decision</div>
                  <div style={{ fontSize: '13px', color: 'var(--text)' }}>{activeTx.recommendedAction.toUpperCase()}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '11px', color: 'var(--muted)', marginBottom: '4px' }}>Agent confidence</div>
                  <div style={{ fontSize: '13px', color: 'var(--sage)' }}>{activeTx.recoveryProbability}%</div>
                </div>
              </div>
            </>
          )}
          {activeEvents.filter(e => e.currentStage === 'AGENT').map(evt => (
             <div key={evt.id} style={{ position: 'absolute', right: '-20px', top: '50%', transform: 'translate(100%, -50%)', zIndex: 10 }}>
               <PipelineEventToken event={evt} />
             </div>
          ))}
        </div>
        <div className="pipeline-line" style={{ height: '16px', position: 'relative' }}></div>

        {/* RISK_GUARD */}
        <div className="pipeline-node" style={{ width: '100%', maxWidth: '400px', backgroundColor: 'var(--ink)', padding: '16px', border: getStatus('RISK_GUARD', activeTx?.currentStage || '') === 'PROCESSING' ? '1px solid var(--gold)' : '1px solid var(--border)', textAlign: 'left', borderRadius: '4px', position: 'relative' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
             <div style={{ fontSize: '11px', color: 'var(--muted)', letterSpacing: '0.1em' }}>05 RISK GUARD</div>
             <NodeBadge status={getStatus('RISK_GUARD', activeTx?.currentStage || '')} />
          </div>
          {getStatus('RISK_GUARD', activeTx?.currentStage || '') !== 'WAITING' && activeTx && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--muted)', marginBottom: '4px' }}>Retry budget</div>
                  <div style={{ fontSize: '13px', color: 'var(--text)' }}>{activeTx.isBlockedByRisk ? '3 / 3' : '1 / 3'}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '11px', color: 'var(--muted)', marginBottom: '4px' }}>Decision</div>
                  <div style={{ fontSize: '13px', color: activeTx.isBlockedByRisk ? 'var(--rust)' : 'var(--sage)' }}>{activeTx.isBlockedByRisk ? '✕ VETOED' : '✓ APPROVED'}</div>
                </div>
              </div>
            </>
          )}
          {activeEvents.filter(e => e.currentStage === 'RISK_GUARD').map(evt => (
             <div key={evt.id} style={{ position: 'absolute', right: '-20px', top: '50%', transform: 'translate(100%, -50%)', zIndex: 10 }}>
               <PipelineEventToken event={evt} />
             </div>
          ))}
        </div>
      </div>

      {/* Connection from RISK GUARD to BRANCHES */}
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <div className="pipeline-line" style={{ height: '24px', position: 'relative' }}></div>
      </div>

      {/* 2. Branches */}
      <div className="pipeline-branches">
        {/* RETRY */}
        <div className="pipeline-branch-card" style={{ border: (getStatus('BRANCH', activeTx?.currentStage || '') !== 'WAITING' && activeTx?.branch === 'RETRY') ? '1px solid var(--gold)' : '1px solid var(--border)' }}>
          <div className="atp-label" style={{ color: (getStatus('BRANCH', activeTx?.currentStage || '') !== 'WAITING' && activeTx?.branch === 'RETRY') ? 'var(--gold)' : 'var(--text)' }}>RETRY</div>
          <div className="atp-value" style={{ fontSize: '11px', marginTop: '8px' }}>54 attempts</div>
          <div className="atp-value" style={{ fontSize: '11px', color: 'var(--sage)' }}>77.8% recovered</div>
          {activeEvents.filter(e => e.currentStage === 'BRANCH' && e.branch === 'RETRY').map(evt => (
             <div key={evt.id} style={{ marginTop: '8px' }}>
               <PipelineEventToken event={evt} />
             </div>
          ))}
        </div>
        {/* NOTIFY */}
        <div className="pipeline-branch-card" style={{ border: (getStatus('BRANCH', activeTx?.currentStage || '') !== 'WAITING' && activeTx?.branch === 'NOTIFY') ? '1px solid var(--gold)' : '1px solid var(--border)' }}>
          <div className="atp-label" style={{ color: (getStatus('BRANCH', activeTx?.currentStage || '') !== 'WAITING' && activeTx?.branch === 'NOTIFY') ? 'var(--gold)' : 'var(--text)' }}>NOTIFY</div>
          <div className="atp-value" style={{ fontSize: '11px', marginTop: '8px' }}>31 attempts</div>
          <div className="atp-value" style={{ fontSize: '11px', color: 'var(--blue)' }}>58.1% converted</div>
          {activeEvents.filter(e => e.currentStage === 'BRANCH' && e.branch === 'NOTIFY').map(evt => (
             <div key={evt.id} style={{ marginTop: '8px' }}>
               <PipelineEventToken event={evt} />
             </div>
          ))}
        </div>
        {/* ALTERNATIVE */}
        <div className="pipeline-branch-card" style={{ border: (getStatus('BRANCH', activeTx?.currentStage || '') !== 'WAITING' && activeTx?.branch === 'ALTERNATIVE') ? '1px solid var(--gold)' : '1px solid var(--border)' }}>
          <div className="atp-label" style={{ color: (getStatus('BRANCH', activeTx?.currentStage || '') !== 'WAITING' && activeTx?.branch === 'ALTERNATIVE') ? 'var(--gold)' : 'var(--text)' }}>ALTERNATIVE</div>
          <div className="atp-value" style={{ fontSize: '11px', marginTop: '8px' }}>18 attempts</div>
          <div className="atp-value" style={{ fontSize: '11px', color: 'var(--gold)' }}>61.1% recovered</div>
          {activeEvents.filter(e => e.currentStage === 'BRANCH' && e.branch === 'ALTERNATIVE').map(evt => (
             <div key={evt.id} style={{ marginTop: '8px' }}>
               <PipelineEventToken event={evt} />
             </div>
          ))}
        </div>
      </div>

      {/* Connection down to outcomes */}
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <div className="pipeline-line" style={{ height: '24px', position: 'relative', marginTop: '16px' }}></div>
      </div>

      {/* 3. Outcomes Panel */}
      <div style={{ textAlign: 'center', marginTop: '8px' }}>
        <div className="atp-label" style={{ fontSize: '12px', color: 'var(--text)' }}>06 OUTCOME</div>
      </div>
      
      {getStatus('OUTCOME', activeTx?.currentStage || '') !== 'WAITING' && activeTx && (
        <div style={{ textAlign: 'center', marginTop: '16px', padding: '16px', border: '1px solid var(--gold)', backgroundColor: 'var(--surface-raised)', borderRadius: '4px', width: '100%', maxWidth: '400px', margin: '16px auto' }}>
          {activeTx.outcomeStatus === 'RECOVERED' && <div style={{ color: 'var(--sage)', fontWeight: 600, fontSize: '13px' }}>✓ RECOVERED<br/><span style={{ fontSize: '18px', fontFamily: 'var(--font-mono)', marginTop: '4px', display: 'block' }}>₹{activeTx.amount.toLocaleString()}</span></div>}
          {activeTx.outcomeStatus === 'SCHEDULED' && <div style={{ color: 'var(--gold)', fontWeight: 600, fontSize: '13px' }}>◷ SCHEDULED<br/><span style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '4px', display: 'block' }}>Retry queued</span></div>}
          {activeTx.outcomeStatus === 'NOTIFIED' && <div style={{ color: 'var(--blue)', fontWeight: 600, fontSize: '13px' }}>→ NOTIFIED<br/><span style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '4px', display: 'block' }}>Customer notification sent</span></div>}
          {activeTx.outcomeStatus === 'BLOCKED' && <div style={{ color: 'var(--rust)', fontWeight: 600, fontSize: '13px' }}>✕ BLOCKED<br/><span style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '4px', display: 'block' }}>Risk Guard veto</span></div>}
          {activeTx.outcomeStatus === 'NOT_RECOVERED' && <div style={{ color: 'var(--rust)', fontWeight: 600, fontSize: '13px' }}>— UNRECOVERED<br/><span style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '4px', display: 'block' }}>Recovery exhausted</span></div>}
        </div>
      )}

      {/* Render Outcome Tokens explicitly */}
      <div style={{ display: 'flex', justifyContent: 'center', minHeight: '60px', marginTop: '16px' }}>
         {activeEvents.filter(e => e.currentStage === 'OUTCOME' || e.currentStage === 'DASHBOARD').map(evt => (
             <div key={evt.id}>
               <PipelineEventToken event={evt} />
             </div>
          ))}
      </div>

    </div>
  );
};
