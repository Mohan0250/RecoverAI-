import React, { useState, useMemo, useEffect } from 'react';
import { useRecoveryEventSimulator } from '../hooks/useRecoveryEventSimulator';
import { mockLedgerData, mockRecoveryBatch } from '../data/mockRecoveryData';
import { TransactionRow } from '../components/TransactionRow';
import type { PaymentEvent, PaymentStatus, ReasoningStep } from '../types/recovery';

export const Recovery: React.FC = () => {
  const [isRunning, setIsRunning] = useState(false);
  const { activeEvents, eventLog, totalRecovered } = useRecoveryEventSimulator(isRunning);
  const [processedCount, setProcessedCount] = useState(0);

  const BATCH_TARGET = 20;

  // Stop batch when target reached
  useEffect(() => {
    if (isRunning && processedCount >= BATCH_TARGET) {
      setIsRunning(false);
    }
  }, [processedCount, isRunning]);

  // Track completed events to increment processed count
  useEffect(() => {
    const completedThisTick = activeEvents.filter(e => e.currentStage === 'DASHBOARD').length;
    if (completedThisTick > 0) {
      setProcessedCount(prev => Math.min(prev + 1, BATCH_TARGET)); // simplified tracking for demo
    }
  }, [activeEvents]);

  const handleReset = () => {
    window.location.reload();
  };

  const combinedData = useMemo(() => {
    const liveMapped: PaymentEvent[] = activeEvents.map(evt => {
      const trace: ReasoningStep[] = [];
      const timestamp = new Date(evt.startTime).toISOString();
      
      trace.push({ agent: 'WEBHOOK', output: 'Payment event received.', reasoning: 'Incoming webhook.', timestamp });
      
      if (evt.currentStage !== 'WEBHOOK') {
        trace.push({ agent: 'FAILURE CLASSIFIER', output: evt.rootCause, reasoning: 'Automated classification based on error codes.', timestamp });
      }
      if (['PREDICTOR', 'AGENT', 'RISK_GUARD', 'BRANCH', 'OUTCOME', 'DASHBOARD'].includes(evt.currentStage)) {
        trace.push({ agent: 'RECOVERY PREDICTOR', output: `${evt.recoveryProbability}% recovery probability`, reasoning: 'Model evaluation of similar patterns.', timestamp });
      }
      if (['AGENT', 'RISK_GUARD', 'BRANCH', 'OUTCOME', 'DASHBOARD'].includes(evt.currentStage)) {
        trace.push({ agent: 'AI RECOVERY AGENT', output: evt.recommendedAction, reasoning: 'Optimal action identified.', timestamp });
      }
      if (['RISK_GUARD', 'BRANCH', 'OUTCOME', 'DASHBOARD'].includes(evt.currentStage)) {
        trace.push({ agent: 'RISK GUARD', output: evt.isBlockedByRisk ? 'BLOCKED' : 'APPROVED', reasoning: evt.isBlockedByRisk ? 'Risk limit exceeded.' : 'Within policy bounds.', timestamp });
      }
      if (['OUTCOME', 'DASHBOARD'].includes(evt.currentStage)) {
        trace.push({ agent: 'OUTCOME', output: evt.outcomeStatus.replace('_', ' '), reasoning: 'Final state reached.', timestamp });
      }

      let status: PaymentStatus = 'processing';
      if (evt.currentStage === 'DASHBOARD' || evt.currentStage === 'OUTCOME') {
         if (evt.outcomeStatus === 'RECOVERED') status = 'recovered';
         else if (evt.outcomeStatus === 'NOT_RECOVERED') status = 'unrecovered' as any;
         else if (evt.outcomeStatus === 'BLOCKED') status = 'blocked';
         else if (evt.outcomeStatus === 'SCHEDULED') status = 'notified' as any;
      }

      return {
        payment_id: evt.id,
        root_cause: evt.rootCause as any,
        action: evt.recommendedAction as any,
        agent: 'AI Recovery Agent',
        amount: evt.amount,
        status,
        payment_method: Math.random() > 0.5 ? 'UPI' : 'CARD',
        attempts: evt.isBlockedByRisk ? 3 : 1,
        recovery_probability: evt.recoveryProbability,
        date: timestamp,
        reasoning_trace: trace,
        isLive: true
      };
    });

    return [...liveMapped, ...mockLedgerData.map(d => ({...d, isLive: false}))];
  }, [activeEvents]);

  const activeDecision = activeEvents.length > 0 ? activeEvents[activeEvents.length - 1] : null;

  return (
    <div style={{ maxWidth: '1500px', width: '100%', margin: '0 auto' }}>
      
      {/* 1. HEADER */}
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
            <button 
              className="primary-btn" 
              onClick={() => setIsRunning(true)}
              disabled={isRunning || processedCount >= BATCH_TARGET}
            >
              {processedCount >= BATCH_TARGET ? 'RUN BATCH AGAIN' : isRunning ? 'PROCESSING BATCH...' : 'RUN RECOVERY BATCH'}
            </button>
          </div>
        </div>
      </header>

      {/* 2. KPI STRIP */}
      <div className="kpi-strip">
        <div className="kpi-block">
          <span className="kpi-label">ATTEMPTED</span>
          <span className="kpi-value">{mockRecoveryBatch.attempted + processedCount}</span>
        </div>
        <div className="kpi-block">
          <span className="kpi-label">RECOVERED</span>
          <span className="kpi-value" style={{ color: 'var(--sage)' }}>{mockRecoveryBatch.recovered}</span>
        </div>
        <div className="kpi-block">
          <span className="kpi-label">SCHEDULED</span>
          <span className="kpi-value" style={{ color: 'var(--gold)' }}>12</span>
        </div>
        <div className="kpi-block">
          <span className="kpi-label">NOTIFIED</span>
          <span className="kpi-value" style={{ color: 'var(--blue)' }}>10</span>
        </div>
        <div className="kpi-block">
          <span className="kpi-label">BLOCKED</span>
          <span className="kpi-value" style={{ color: 'var(--rust)' }}>8</span>
        </div>
        <div className="kpi-block">
          <span className="kpi-label">NOT RECOVERED</span>
          <span className="kpi-value" style={{ color: 'var(--muted)' }}>{mockRecoveryBatch.notRecovered}</span>
        </div>
      </div>

      {/* 3. LIVE BATCH STATUS */}
      {(isRunning || processedCount > 0) && (
        <div className="live-batch-bar" style={{ borderColor: processedCount >= BATCH_TARGET ? 'var(--sage)' : 'var(--gold)' }}>
          {processedCount >= BATCH_TARGET ? (
            <>
              <div style={{ color: 'var(--sage)', fontWeight: 600 }}>● BATCH COMPLETE</div>
              <div style={{ color: 'var(--muted)' }}>{BATCH_TARGET} / {BATCH_TARGET} PAYMENTS PROCESSED</div>
            </>
          ) : (
            <>
              <div style={{ color: 'var(--gold)', fontWeight: 600 }}>
                <div className="status-dot" style={{ display: 'inline-block', marginRight: '8px', backgroundColor: 'var(--gold)' }}></div>
                PROCESSING
              </div>
              <div style={{ color: 'var(--muted)' }}>PAYMENT: <span style={{ color: 'var(--text)' }}>{activeDecision?.id || '...'}</span></div>
              <div style={{ color: 'var(--muted)' }}>STAGE: <span style={{ color: 'var(--text)' }}>{activeDecision?.currentStage || '...'}</span></div>
              <div style={{ flex: 1, backgroundColor: 'var(--ink)', height: '4px', borderRadius: '2px', overflow: 'hidden', marginLeft: '16px' }}>
                <div style={{ width: `${(processedCount / BATCH_TARGET) * 100}%`, height: '100%', backgroundColor: 'var(--gold)', transition: 'width 0.3s' }}></div>
              </div>
              <div style={{ color: 'var(--muted)' }}>PROGRESS: <span style={{ color: 'var(--text)' }}>{processedCount} / {BATCH_TARGET}</span></div>
            </>
          )}
        </div>
      )}

      {/* 4. MAIN OPERATIONS GRID */}
      <div className="operations-grid">
        
        {/* LEFT: DECISION FEED */}
        <div>
          <div style={{ marginBottom: '24px' }}>
            <h3 className="panel-header" style={{ marginBottom: '8px', borderBottom: 'none' }}>RECOVERY DECISIONS</h3>
            <p style={{ color: 'var(--muted)', fontSize: '13px' }}>Every automated recovery action is recorded and reviewable.</p>
          </div>
          <div className="panel" style={{ padding: 0, overflowX: 'auto' }}>
            <table className="ledger-table">
              <thead>
                <tr>
                  <th className="ledger-th">Payment</th>
                  <th className="ledger-th">Amount</th>
                  <th className="ledger-th">Method</th>
                  <th className="ledger-th">Root Cause</th>
                  <th className="ledger-th">Attempts</th>
                  <th className="ledger-th">Rec. Prob</th>
                  <th className="ledger-th">Action</th>
                  <th className="ledger-th">Status</th>
                </tr>
              </thead>
              <tbody>
                {combinedData.map(payment => (
                  <TransactionRow key={payment.payment_id} payment={payment} isLive={(payment as any).isLive} />
                ))}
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
                  <div className="decision-label">ANALYZING PAYMENT</div>
                  <div className="decision-value-hero" style={{ fontSize: '18px', color: 'var(--gold)', marginBottom: '8px' }}>{activeDecision.id}</div>
                  <div className="td-mono" style={{ fontSize: '16px' }}>₹{activeDecision.amount.toLocaleString()}</div>
                  <div style={{ color: 'var(--muted)', fontSize: '13px', marginTop: '4px' }}>{activeDecision.rootCause.toUpperCase()}</div>
                </div>

                <div className="decision-section">
                  <div className="decision-label">RECOVERY PROBABILITY</div>
                  <div className="decision-value-hero" style={{ color: 'var(--gold)' }}>{activeDecision.recoveryProbability}%</div>
                </div>

                <div className="decision-section">
                  <div className="decision-label">RECOMMENDED ACTION</div>
                  <div className="decision-value-hero" style={{ fontSize: '16px' }}>{activeDecision.recommendedAction.toUpperCase()}</div>
                </div>

                <div className="decision-section">
                  <div className="decision-label">RISK GUARD</div>
                  <div style={{ fontSize: '13px', color: 'var(--text)', marginBottom: '4px' }}>{activeDecision.isBlockedByRisk ? '3 / 3' : '1 / 3'} RETRIES</div>
                  <div style={{ color: activeDecision.isBlockedByRisk ? 'var(--rust)' : 'var(--sage)', fontWeight: 600, fontSize: '13px' }}>
                    ● {activeDecision.isBlockedByRisk ? 'VETOED' : 'APPROVED'}
                  </div>
                </div>

                <div className="decision-section">
                  <div className="decision-label">CURRENT STAGE</div>
                  <div style={{ fontSize: '13px', color: 'var(--text)' }}>{activeDecision.currentStage.replace('_', ' ')}</div>
                </div>
              </>
            ) : (
              <div style={{ color: 'var(--muted)', fontSize: '13px', textAlign: 'center', padding: '32px 0' }}>
                LOADING EVENT...
              </div>
            )}
          </div>

          {/* WHY THIS DECISION */}
          {activeDecision && (
            <div style={{ marginTop: '24px', backgroundColor: 'var(--surface)', border: '1px solid var(--border)', padding: '24px', borderRadius: '4px' }}>
              <div className="decision-label">WHY THIS DECISION?</div>
              <p style={{ color: 'var(--text)', fontSize: '13px', lineHeight: '1.5', marginBottom: '16px' }}>
                {activeDecision.rootCause} detected. 
                Recovery probability is {activeDecision.recoveryProbability > 50 ? 'high' : 'low'} because the failure appears 
                {activeDecision.recoveryProbability > 50 ? ' transient' : ' hard'} and the payment has 
                {activeDecision.isBlockedByRisk ? ' reached the retry ceiling.' : ' not reached the retry ceiling.'}
              </p>
              <div style={{ color: 'var(--gold)', fontSize: '13px', fontWeight: 600 }}>
                Recommended action: <br/>
                <span style={{ color: 'var(--text)', fontWeight: 'normal' }}>{activeDecision.recommendedAction}</span>
              </div>
            </div>
          )}

          {/* HUMAN REVIEW */}
          {activeDecision && (
             <div className="human-override-panel">
               <div className="decision-label">DECISION REVIEW</div>
               <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                 <button className="override-btn success">APPROVE</button>
                 <button className="override-btn danger">BLOCK</button>
                 <button className="override-btn">CHANGE ACTION</button>
               </div>
               <div style={{ fontSize: '10px', color: 'var(--muted)', marginTop: '8px' }}>Manual override — DEMO</div>
             </div>
          )}

          {/* RISK GUARD PANEL */}
          <div className="policy-panel" style={{ marginTop: '32px', borderColor: 'var(--border)', backgroundColor: 'var(--ink)' }}>
            <div>
              <div className="decision-label" style={{ marginBottom: '8px' }}>DEMO POLICY GUARD</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '12px', marginBottom: '12px' }}>
                <div>
                   <div style={{ color: 'var(--muted)', fontSize: '11px' }}>MAX RETRIES</div>
                   <div style={{ color: 'var(--text)', fontSize: '16px' }}>3</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                   <div style={{ color: 'var(--muted)', fontSize: '11px' }}>WINDOW</div>
                   <div style={{ color: 'var(--text)', fontSize: '16px' }}>24 HOURS</div>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--muted)', fontSize: '12px' }}>RISK VETOES</span>
                  <span style={{ color: 'var(--rust)', fontSize: '14px', fontFamily: 'var(--font-mono)' }}>12</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--muted)', fontSize: '12px' }}>RETRY CEILINGS</span>
                  <span style={{ color: 'var(--gold)', fontSize: '14px', fontFamily: 'var(--font-mono)' }}>8</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--muted)', fontSize: '12px' }}>RETRY STORMS</span>
                  <span style={{ color: 'var(--sage)', fontSize: '14px', fontFamily: 'var(--font-mono)' }}>0</span>
                </div>
              </div>
            </div>
            <div style={{ color: 'var(--sage)', fontWeight: 600, fontSize: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div className="status-dot"></div> BOUNDED AUTOMATION
            </div>
          </div>
        </div>
      </div>

      {/* 5. BOTTOM ANALYTICS ROW */}
      <div className="operations-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', marginTop: '64px' }}>
        
        {/* RECOVERY ACTIONS DISTRIBUTION */}
        <div className="panel">
          <h3 className="panel-header">RECOVERY ACTIONS</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <div style={{ fontWeight: 600, fontSize: '13px' }}>RETRY</div>
                <div style={{ color: 'var(--sage)', fontWeight: 600, fontSize: '13px' }}>77.8%</div>
              </div>
              <div style={{ color: 'var(--muted)', fontSize: '12px' }}>54 attempts • 42 recovered</div>
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <div style={{ fontWeight: 600, fontSize: '13px' }}>NOTIFY</div>
                <div style={{ color: 'var(--blue)', fontWeight: 600, fontSize: '13px' }}>58.1%</div>
              </div>
              <div style={{ color: 'var(--muted)', fontSize: '12px' }}>31 attempts • 18 converted</div>
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <div style={{ fontWeight: 600, fontSize: '13px' }}>ALTERNATIVE METHOD</div>
                <div style={{ color: 'var(--gold)', fontWeight: 600, fontSize: '13px' }}>61.1%</div>
              </div>
              <div style={{ color: 'var(--muted)', fontSize: '12px' }}>18 attempts • 11 recovered</div>
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <div style={{ fontWeight: 600, fontSize: '13px' }}>BLOCKED</div>
                <div style={{ color: 'var(--rust)', fontWeight: 600, fontSize: '13px' }}>0%</div>
              </div>
              <div style={{ color: 'var(--muted)', fontSize: '12px' }}>12 attempts • 0 recovered</div>
            </div>
          </div>
        </div>

        {/* OUTCOME BREAKDOWN */}
        <div className="panel">
          <h3 className="panel-header">RECOVERY OUTCOMES</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
              <span style={{ color: 'var(--sage)', fontSize: '13px', fontWeight: 600 }}>RECOVERED</span>
              <span className="td-mono">{mockRecoveryBatch.recovered}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
              <span style={{ color: 'var(--gold)', fontSize: '13px', fontWeight: 600 }}>SCHEDULED</span>
              <span className="td-mono">12</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
              <span style={{ color: 'var(--blue)', fontSize: '13px', fontWeight: 600 }}>NOTIFIED</span>
              <span className="td-mono">10</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
              <span style={{ color: 'var(--rust)', fontSize: '13px', fontWeight: 600 }}>BLOCKED</span>
              <span className="td-mono">8</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
              <span style={{ color: 'var(--muted)', fontSize: '13px', fontWeight: 600 }}>NOT RECOVERED</span>
              <span className="td-mono">{mockRecoveryBatch.notRecovered}</span>
            </div>
          </div>
        </div>

        {/* LIVE ACTIVITY FEED */}
        <div className="panel">
          <h3 className="panel-header">LIVE ACTIVITY</h3>
          <div className="event-feed" style={{ maxHeight: '300px' }}>
            {eventLog.slice(0, 8).map((log, idx) => (
              <div key={idx} className="feed-item">
                <div className="feed-time">{new Date(log.time).toLocaleTimeString([], { hour12: false })}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <div className="feed-id" style={{ color: 'var(--gold)' }}>{log.paymentId}</div>
                  <div className="feed-desc" style={{ marginTop: 0 }}>{log.message}</div>
                </div>
              </div>
            ))}
            {eventLog.length === 0 && (
              <div style={{ color: 'var(--muted)', fontSize: '12px', textAlign: 'center', padding: '24px 0' }}>
                No recent activity.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 6. RECOVERY IMPACT */}
      <div style={{ marginTop: '64px', borderTop: '1px solid var(--border)', paddingTop: '48px', paddingBottom: '48px', textAlign: 'center' }}>
        <div style={{ fontSize: '11px', color: 'var(--muted)', letterSpacing: '0.1em', marginBottom: '16px' }}>RECOVERY IMPACT</div>
        <div style={{ fontSize: '24px', color: 'var(--text)', lineHeight: '1.4', maxWidth: '600px', margin: '0 auto' }}>
          <span style={{ fontFamily: 'var(--font-serif)', color: 'var(--gold)', fontSize: '42px', display: 'block', marginBottom: '16px' }}>
            ₹{totalRecovered.toLocaleString()}
          </span>
          recovered from <strong style={{ color: 'var(--sage)' }}>{mockRecoveryBatch.recovered} payments</strong> while <strong style={{ color: 'var(--rust)' }}>8 payments</strong> were correctly stopped by policy.
        </div>
      </div>

    </div>
  );
};
