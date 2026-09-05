import React from 'react';
import { useSimulation } from '../context/RecoverySimulationContext';

export const Recovery: React.FC = () => {
  const { activeEvents, eventLog, globalMetrics, isRunning, batchState, startSimulation, resetSimulation } = useSimulation();

  const handleReset = () => {
    resetSimulation();
  };

  const activeDecision = activeEvents.length > 0 ? activeEvents[activeEvents.length - 1] : null;
  const processedCount = batchState.processed;
  const BATCH_TARGET = batchState.total;

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'RECOVERED': return 'var(--sage)';
      case 'NOTIFIED': return 'var(--blue)';
      case 'BLOCKED': return 'var(--rust)';
      case 'UNRECOVERED': return 'var(--rust)';
      default: return 'var(--muted)';
    }
  };

  return (
    <div style={{ maxWidth: '1500px', width: '100%', margin: '0 auto' }}>
      
      {/* HEADER */}
      <header className="page-header" style={{ paddingBottom: '24px', borderBottom: 'none' }}>
        <div>
          <h2 className="header-eyebrow">RECOVERY OPERATIONS</h2>
          <h1 className="header-title">Agent decisions, recovery actions & audit history.</h1>
        </div>
        <div className="header-meta" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div className="engine-status" style={{ margin: 0 }}>
              <div className="status-dot" style={{ backgroundColor: isRunning ? 'var(--sage)' : 'var(--muted)' }}></div>
              <span style={{ color: isRunning ? 'var(--text)' : 'var(--muted)' }}>
                {isRunning ? 'LIVE' : 'IDLE'}
              </span>
            </div>
            <div className="env-label">DEMO / SIMULATED</div>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button className="secondary-btn" onClick={handleReset}>RESET DEMO</button>
            {!isRunning ? (
              <button className="primary-btn" onClick={startSimulation}>RUN LIVE BATCH</button>
            ) : (
              <button className="primary-btn" disabled>PROCESSING BATCH...</button>
            )}
          </div>
        </div>
      </header>

      {/* LIVE BATCH STATUS */}
      {(isRunning || processedCount > 0) && (
        <div className="live-batch-bar" style={{ borderColor: processedCount >= BATCH_TARGET ? 'var(--sage)' : 'var(--gold)', marginBottom: '32px' }}>
          {processedCount >= BATCH_TARGET ? (
            <>
              <div style={{ color: 'var(--sage)', fontWeight: 600 }}>● BATCH COMPLETE</div>
              <div style={{ color: 'var(--muted)' }}>{BATCH_TARGET} / {BATCH_TARGET} PROCESSED</div>
            </>
          ) : (
            <>
              <div style={{ color: 'var(--gold)', fontWeight: 600 }}>
                <div className="status-dot" style={{ display: 'inline-block', marginRight: '8px', backgroundColor: 'var(--gold)' }}></div>
                LIVE BATCH PROCESSING
              </div>
              <div style={{ color: 'var(--muted)' }}>{BATCH_TARGET} PAYMENTS</div>
              <div style={{ flex: 1, backgroundColor: 'var(--ink)', height: '4px', borderRadius: '2px', overflow: 'hidden', marginLeft: '16px', marginRight: '16px' }}>
                <div style={{ width: `${(processedCount / BATCH_TARGET) * 100}%`, height: '100%', backgroundColor: 'var(--gold)', transition: 'width 0.3s' }}></div>
              </div>
              <div style={{ color: 'var(--muted)' }}>PROCESSED <span style={{ color: 'var(--text)', marginLeft: '8px' }}>{processedCount} / {BATCH_TARGET}</span></div>
            </>
          )}
        </div>
      )}

      {/* MAIN OPERATIONS GRID */}
      <div className="operations-grid">
        
        {/* LEFT: RESULTS & MONEY-FIRST VIEW */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          
          {/* BATCH RESULT */}
          {processedCount > 0 && (
            <div className="panel" style={{ backgroundColor: 'var(--ink)' }}>
               <h3 className="panel-header">BATCH RESULT</h3>
               <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginTop: '16px' }}>
                 <div>
                   <div className="decision-label">RECOVERED</div>
                   <div className="td-mono" style={{ color: 'var(--sage)', fontSize: '20px' }}>{globalMetrics.recoveredCount}</div>
                 </div>
                 <div>
                   <div className="decision-label">NOTIFIED</div>
                   <div className="td-mono" style={{ color: 'var(--blue)', fontSize: '20px' }}>{globalMetrics.totalPayments - globalMetrics.recoveredCount - globalMetrics.stoppedByLimit - globalMetrics.notRecovered}</div>
                 </div>
                 <div>
                   <div className="decision-label">BLOCKED</div>
                   <div className="td-mono" style={{ color: 'var(--rust)', fontSize: '20px' }}>{globalMetrics.stoppedByLimit}</div>
                 </div>
                 <div>
                   <div className="decision-label">UNRECOVERED</div>
                   <div className="td-mono" style={{ color: 'var(--rust)', fontSize: '20px' }}>{globalMetrics.notRecovered}</div>
                 </div>
               </div>
            </div>
          )}

          {/* MONEY-FIRST VIEW */}
          <div className="panel">
            <h3 className="panel-header">RECOVERY VALUE</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginTop: '16px' }}>
                 <div>
                   <div className="decision-label">AT RISK</div>
                   <div className="td-mono" style={{ color: 'var(--text)', fontSize: '24px' }}>₹{globalMetrics.revenueAtRisk.toLocaleString()}</div>
                 </div>
                 <div>
                   <div className="decision-label">RECOVERED</div>
                   <div className="td-mono" style={{ color: 'var(--gold)', fontSize: '24px' }}>₹{globalMetrics.totalRecoveredAmount.toLocaleString()}</div>
                 </div>
                 <div>
                   <div className="decision-label">LOST</div>
                   <div className="td-mono" style={{ color: 'var(--rust)', fontSize: '24px' }}>₹{(globalMetrics.revenueAtRisk - globalMetrics.totalRecoveredAmount).toLocaleString()}</div>
                 </div>
                 <div>
                   <div className="decision-label">RECOVERY RATE</div>
                   <div className="td-mono" style={{ color: 'var(--sage)', fontSize: '24px' }}>{globalMetrics.recoveryRate}%</div>
                 </div>
            </div>
          </div>

          {/* FAILURE TRANSPARENCY */}
          <div className="panel" style={{ padding: 0, overflowX: 'auto' }}>
            <div style={{ padding: '24px 24px 16px 24px' }}>
              <h3 className="panel-header" style={{ borderBottom: 'none', paddingBottom: 0, marginBottom: 0 }}>NOT RECOVERED</h3>
              <div style={{ fontSize: '13px', color: 'var(--muted)', marginTop: '8px' }}>Payments that could not be recovered by the AI agent.</div>
            </div>
            <table className="ledger-table">
              <thead>
                <tr>
                  <th className="ledger-th">Payment ID</th>
                  <th className="ledger-th">Amount</th>
                  <th className="ledger-th">Root Cause</th>
                  <th className="ledger-th">Prob.</th>
                  <th className="ledger-th">Attempts</th>
                  <th className="ledger-th">Risk Decision</th>
                  <th className="ledger-th">Reason</th>
                </tr>
              </thead>
              <tbody>
                {batchState.failedPayments.map(p => (
                   <tr key={p.paymentId} className="ledger-row">
                     <td className="ledger-td td-mono" style={{ color: 'var(--text)' }}>{p.paymentId}</td>
                     <td className="ledger-td td-mono">₹{p.amount.toLocaleString()}</td>
                     <td className="ledger-td">{p.failureReason}</td>
                     <td className="ledger-td td-mono" style={{ color: 'var(--gold)' }}>{p.recoveryProbability || 0}%</td>
                     <td className="ledger-td td-mono">{p.attempts} / 3</td>
                     <td className="ledger-td" style={{ color: p.riskDecision === 'VETOED' ? 'var(--rust)' : 'var(--sage)', fontWeight: 600 }}>{p.riskDecision}</td>
                     <td className="ledger-td">
                       <span style={{ color: getStatusColor(p.status), fontWeight: 600 }}>{p.status}</span>
                     </td>
                   </tr>
                ))}
                {batchState.failedPayments.length === 0 && (
                   <tr>
                     <td colSpan={7} style={{ padding: '32px', textAlign: 'center', color: 'var(--muted)' }}>No failed payments to show.</td>
                   </tr>
                )}
              </tbody>
            </table>
          </div>

        </div>

        {/* RIGHT: ACTIVE AI DECISION PANEL */}
        <div>
          <h3 className="panel-header" style={{ marginBottom: '16px', borderBottom: 'none' }}>ACTIVE AI DECISION</h3>
          
          <div className="active-decision-panel">
            {!activeDecision && !isRunning && processedCount === 0 ? (
              <div style={{ color: 'var(--muted)', fontSize: '13px', textAlign: 'center', padding: '32px 0' }}>
                WAITING FOR NEXT PAYMENT
              </div>
            ) : !activeDecision && processedCount >= BATCH_TARGET ? (
               <div style={{ color: 'var(--sage)', fontSize: '13px', textAlign: 'center', padding: '32px 0' }}>
                BATCH PROCESSING COMPLETE
              </div>
            ) : activeDecision ? (
              <>
                <div className="decision-section">
                  <div className="decision-label">CURRENT PAYMENT</div>
                  <div className="decision-value-hero" style={{ fontSize: '18px', color: 'var(--gold)', marginBottom: '8px' }}>{activeDecision.id}</div>
                  <div className="td-mono" style={{ fontSize: '16px' }}>₹{activeDecision.amount.toLocaleString()}</div>
                </div>

                <div className="decision-section">
                  <div className="decision-label">CURRENT STAGE</div>
                  <div style={{ fontSize: '13px', color: 'var(--text)' }}>{activeDecision.currentStage.replace('_', ' ')}</div>
                </div>

                <div className="decision-section">
                  <div className="decision-label">ROOT CAUSE</div>
                  <div style={{ color: 'var(--muted)', fontSize: '13px' }}>{activeDecision.rootCause.toUpperCase()}</div>
                </div>

                {activeDecision.recoveryProbability > 0 && (
                  <div className="decision-section">
                    <div className="decision-label">RECOVERY PROBABILITY</div>
                    <div className="decision-value-hero" style={{ color: 'var(--gold)' }}>{activeDecision.recoveryProbability}%</div>
                  </div>
                )}

                {activeDecision.recommendedAction && (
                  <div className="decision-section">
                    <div className="decision-label">RECOMMENDED ACTION</div>
                    <div className="decision-value-hero" style={{ fontSize: '16px' }}>{activeDecision.recommendedAction.toUpperCase()}</div>
                  </div>
                )}

                {activeDecision.currentStage === 'OUTCOME' && (
                  <div className="decision-section">
                    <div className="decision-label">RISK GUARD</div>
                    <div style={{ color: activeDecision.isBlockedByRisk ? 'var(--rust)' : 'var(--sage)', fontWeight: 600, fontSize: '13px' }}>
                      ● {activeDecision.isBlockedByRisk ? 'VETOED' : 'APPROVED'}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div style={{ color: 'var(--muted)', fontSize: '13px', textAlign: 'center', padding: '32px 0' }}>
                LOADING EVENT...
              </div>
            )}
          </div>

          {/* RETRY POLICY GUARD PANEL */}
          <div className="policy-panel" style={{ marginTop: '32px', borderColor: 'var(--border)', backgroundColor: 'var(--ink)' }}>
            <div>
              <div className="decision-label" style={{ marginBottom: '8px' }}>RETRY POLICY</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '12px', marginBottom: '12px' }}>
                <div>
                  <div style={{ fontSize: '10px', color: 'var(--muted)', letterSpacing: '0.1em' }}>MAX RETRIES</div>
                  <div className="td-mono" style={{ fontSize: '14px', color: 'var(--text)' }}>3</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '10px', color: 'var(--muted)', letterSpacing: '0.1em' }}>WINDOW</div>
                  <div className="td-mono" style={{ fontSize: '14px', color: 'var(--text)' }}>24 HOURS</div>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '12px' }}>
                <span style={{ color: 'var(--muted)' }}>PAYMENTS AT CEILING</span>
                <span className="td-mono" style={{ color: 'var(--rust)' }}>{batchState.failedPayments.filter(p => p.attempts >= 3).length}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '12px' }}>
                <span style={{ color: 'var(--muted)' }}>RISK VETOES</span>
                <span className="td-mono" style={{ color: 'var(--rust)' }}>{globalMetrics.stoppedByLimit}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px', fontSize: '12px' }}>
                <span style={{ color: 'var(--muted)' }}>RETRY STORMS</span>
                <span className="td-mono" style={{ color: 'var(--sage)' }}>0</span>
              </div>
              <div style={{ color: 'var(--sage)', fontSize: '11px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div className="status-dot" style={{ width: '6px', height: '6px' }}></div> BOUNDED AUTOMATION ACTIVE
              </div>
            </div>
          </div>

          {/* BATCH ACTIVITY FEED */}
          <div className="panel" style={{ marginTop: '32px' }}>
            <h3 className="panel-header">BATCH ACTIVITY</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px', maxHeight: '400px', overflowY: 'auto' }}>
              {eventLog.map(log => (
                <div key={log.id} style={{ display: 'flex', flexDirection: 'column', gap: '4px', borderBottom: '1px solid var(--border)', paddingBottom: '12px' }}>
                  <div className="td-mono" style={{ fontSize: '11px', color: 'var(--muted)' }}>
                    {new Date(log.time).toLocaleTimeString([], { hour12: false })}
                  </div>
                  <div className="td-mono" style={{ fontSize: '13px', color: 'var(--gold)' }}>
                    {log.paymentId}
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--text)' }}>
                    {log.message}
                  </div>
                </div>
              ))}
              {eventLog.length === 0 && (
                <div style={{ color: 'var(--muted)', fontSize: '13px' }}>No activity yet.</div>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
