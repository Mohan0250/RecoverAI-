import React, { useLayoutEffect, useMemo } from 'react';
import { RecoveryPipelineMap } from '../components/Pipeline/RecoveryPipelineMap';
import { RecoveryChart } from '../components/RecoveryChart';
import { LiveEventFeed } from '../components/Pipeline/LiveEventFeed';
import { runEntranceAnimation } from '../animations/entranceAnimation';
import { useSimulation } from '../context/RecoverySimulationContext';

export const Overview: React.FC = () => {
  const { eventLog, totalRecovered, activeEvents, isRunning, isPaused, startSimulation, pauseSimulation, resumeSimulation, resetSimulation } = useSimulation();
  
  useLayoutEffect(() => {
    runEntranceAnimation();
  }, []);

  // Compute live metrics
  const dynamicStats = useMemo(() => {
    let recoveredCount = 71; 
    let attempted = 103; 
    let totalPayments = 128; 
    let notRecovered = 32; 
    let stoppedByLimit = 8; 
    
    activeEvents.forEach(evt => {
       if (evt.currentStage === 'DASHBOARD' || evt.currentStage === 'OUTCOME') {
          attempted++;
          totalPayments++;
          if (evt.outcomeStatus === 'RECOVERED') recoveredCount++;
          else if (evt.outcomeStatus === 'BLOCKED') {
             stoppedByLimit++;
             notRecovered++;
          } else notRecovered++;
       }
    });

    const revenueAtRisk = 239000 + (totalPayments - 128) * 5000;
    const recoveryRate = Math.round((recoveredCount / Math.max(attempted, 1)) * 100);

    return { totalPayments, attempted, recoveredCount, notRecovered, stoppedByLimit, revenueAtRisk, recoveryRate };
  }, [activeEvents]);

  const activeTransaction = activeEvents.length > 0 ? activeEvents[activeEvents.length - 1] : null;

  const getDisplayStage = (stage: string) => {
    switch (stage) {
      case 'WEBHOOK': return 'WEBHOOK';
      case 'CLASSIFIER': return 'CLASSIFIER';
      case 'PREDICTOR': return 'PREDICTOR';
      case 'AGENT': return 'AI AGENT';
      case 'RISK_GUARD': return 'RISK GUARD';
      case 'BRANCH': return 'ACTION';
      case 'OUTCOME': return 'OUTCOME';
      case 'DASHBOARD': return 'OUTCOME';
      default: return stage;
    }
  };

  const getTimelineStatus = (stage: string, current: string) => {
    const order = ['WEBHOOK', 'CLASSIFIER', 'PREDICTOR', 'AGENT', 'RISK_GUARD', 'BRANCH', 'OUTCOME'];
    let c = current === 'DASHBOARD' ? 'OUTCOME' : current;
    const sIdx = order.indexOf(stage);
    const cIdx = order.indexOf(c);
    
    if (sIdx < cIdx) return '✓';
    if (sIdx === cIdx) return '●';
    return '○';
  };

  return (
    <div style={{ maxWidth: '1500px', width: '100%', margin: '0 auto', padding: '36px 48px' }}>
      
      {/* 1. HERO HEADER */}
      <header className="page-header" style={{ paddingBottom: '32px', borderBottom: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ maxWidth: '600px' }}>
          <h2 className="header-eyebrow">REVENUE RECOVERY</h2>
          <h1 className="header-title">Recover more revenue.<br/>Automatically.</h1>
          <p className="header-desc">
            RecoverAI identifies failed payments, predicts recovery potential, and recommends the next best action.
          </p>
        </div>
        
        <div className="header-meta" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div className="engine-status" style={{ margin: 0 }}>
              <div className="status-dot" style={{ backgroundColor: (isRunning && !isPaused) ? 'var(--sage)' : isPaused ? 'var(--gold)' : 'var(--muted)' }}></div>
              <span style={{ color: (isRunning && !isPaused) ? 'var(--text)' : 'var(--muted)' }}>
                {isRunning && !isPaused ? 'LIVE' : isPaused ? 'PAUSED' : 'IDLE'}
              </span>
            </div>
            <div className="env-label">DEMO / SIMULATED</div>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button className="secondary-btn" onClick={resetSimulation}>RESET DEMO</button>
            {!isRunning ? (
              <button className="primary-btn" onClick={startSimulation}>START LIVE SIMULATION</button>
            ) : isPaused ? (
              <button className="primary-btn" onClick={resumeSimulation}>RESUME SIMULATION</button>
            ) : (
              <button className="primary-btn" onClick={pauseSimulation}>PAUSE SIMULATION</button>
            )}
          </div>
        </div>
      </header>

      {/* 2. KPI STRIP */}
      <div className="kpi-strip" style={{ marginBottom: '32px' }}>
        <div className="kpi-block">
          <span className="kpi-label">RECOVERED</span>
          <span className="kpi-value" style={{ color: 'var(--gold)' }}>₹{totalRecovered.toLocaleString()}</span>
        </div>
        <div className="kpi-block">
          <span className="kpi-label">AT RISK</span>
          <span className="kpi-value">₹{dynamicStats.revenueAtRisk.toLocaleString()}</span>
        </div>
        <div className="kpi-block">
          <span className="kpi-label">POTENTIAL</span>
          <span className="kpi-value">₹18,397</span>
        </div>
        <div className="kpi-block">
          <span className="kpi-label">RECOVERY RATE</span>
          <span className="kpi-value" style={{ color: 'var(--sage)' }}>{dynamicStats.recoveryRate}%</span>
        </div>
        <div className="kpi-block">
          <span className="kpi-label">PAYMENTS RECOVERED</span>
          <span className="kpi-value">{dynamicStats.recoveredCount} / {dynamicStats.attempted}</span>
        </div>
      </div>

      {/* 3. PIPELINE GRID */}
      <div className="overview-pipeline-grid">
        {/* PIPELINE */}
        <section className="panel" style={{ padding: '32px 32px 24px 32px', overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h3 className="panel-header" style={{ marginBottom: 0, borderBottom: 'none' }}>LIVE RECOVERY PIPELINE</h3>
            {isRunning && !isPaused && (
              <div className="agent-live-indicator" style={{ marginBottom: 0 }}>
                <div className="status-dot"></div>
                LIVE {dynamicStats.totalPayments} EVENTS
              </div>
            )}
          </div>
          <RecoveryPipelineMap />
        </section>

        {/* ACTIVE TRANSACTION PANEL */}
        <div className="active-transaction-panel">
          <div className="atp-header">ACTIVE RECOVERY</div>
          
          {activeTransaction ? (
            <>
              <div className="atp-block">
                <div className="atp-label">PAYMENT</div>
                <div className="atp-value">{activeTransaction.id}</div>
                <div className="atp-value hero" style={{ marginTop: '4px' }}>₹{activeTransaction.amount.toLocaleString()}</div>
                <div className="atp-value" style={{ marginTop: '4px', color: 'var(--rust)' }}>{activeTransaction.rootCause}</div>
              </div>
              
              <div className="atp-block">
                <div className="atp-label">RECOVERY PROBABILITY</div>
                <div className="atp-value" style={{ color: 'var(--gold)' }}>{activeTransaction.recoveryProbability}%</div>
              </div>

              <div className="atp-block">
                <div className="atp-label">CURRENT STAGE</div>
                <div className="atp-value" style={{ color: 'var(--sage)' }}>{getDisplayStage(activeTransaction.currentStage)}</div>
              </div>

              <div className="atp-block">
                <div className="atp-label">RECOMMENDED</div>
                <div className="atp-value">{activeTransaction.recommendedAction}</div>
              </div>

              <div className="atp-block">
                <div className="atp-label">RISK GUARD</div>
                <div className="atp-value" style={{ color: activeTransaction.isBlockedByRisk ? 'var(--rust)' : 'var(--sage)' }}>
                  {activeTransaction.isBlockedByRisk ? '✕ VETOED' : '✓ APPROVED'}
                </div>
                <div className="atp-value" style={{ color: 'var(--muted)', fontSize: '11px', marginTop: '4px' }}>
                  {activeTransaction.isBlockedByRisk ? '3 / 3 RETRIES' : '1 / 3 RETRIES'}
                </div>
              </div>

              {/* TIMELINE */}
              <div style={{ borderTop: '1px dashed var(--border)', paddingTop: '16px', marginTop: 'auto' }}>
                <div className="atp-label" style={{ marginBottom: '12px' }}>TIMELINE</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px', fontFamily: 'var(--font-mono)' }}>
                  <div style={{ color: getTimelineStatus('WEBHOOK', activeTransaction.currentStage) !== '○' ? 'var(--text)' : 'var(--muted)' }}>{getTimelineStatus('WEBHOOK', activeTransaction.currentStage)} Webhook</div>
                  <div style={{ color: getTimelineStatus('CLASSIFIER', activeTransaction.currentStage) !== '○' ? 'var(--text)' : 'var(--muted)' }}>{getTimelineStatus('CLASSIFIER', activeTransaction.currentStage)} Classifier</div>
                  <div style={{ color: getTimelineStatus('PREDICTOR', activeTransaction.currentStage) !== '○' ? 'var(--text)' : 'var(--muted)' }}>{getTimelineStatus('PREDICTOR', activeTransaction.currentStage)} Predictor</div>
                  <div style={{ color: getTimelineStatus('AGENT', activeTransaction.currentStage) !== '○' ? 'var(--text)' : 'var(--muted)' }}>{getTimelineStatus('AGENT', activeTransaction.currentStage)} AI Agent</div>
                  <div style={{ color: getTimelineStatus('RISK_GUARD', activeTransaction.currentStage) !== '○' ? 'var(--text)' : 'var(--muted)' }}>{getTimelineStatus('RISK_GUARD', activeTransaction.currentStage)} Risk Guard</div>
                  <div style={{ color: getTimelineStatus('OUTCOME', activeTransaction.currentStage) !== '○' ? 'var(--text)' : 'var(--muted)' }}>{getTimelineStatus('OUTCOME', activeTransaction.currentStage)} Outcome</div>
                </div>
              </div>
            </>
          ) : (
            <div style={{ color: 'var(--muted)', fontSize: '12px', fontFamily: 'var(--font-mono)' }}>
              WAITING FOR NEXT EVENT...
            </div>
          )}
        </div>
      </div>

      {/* 4. LOWER DASHBOARD */}
      <div style={{ marginTop: '32px' }} className="overview-pipeline-grid">
        {/* RECOVERY PERFORMANCE */}
        <section className="panel" style={{ padding: '24px' }}>
          <h3 className="panel-header" style={{ marginBottom: '16px' }}>RECOVERY PERFORMANCE</h3>
          <div className="chart-container" style={{ height: '300px' }}>
            <RecoveryChart />
          </div>
        </section>

        {/* LIVE ACTIVITY */}
        <section className="panel" style={{ padding: '24px' }}>
          <h3 className="panel-header" style={{ marginBottom: '16px' }}>LIVE ACTIVITY</h3>
          <LiveEventFeed logs={eventLog} />
        </section>
      </div>

      {/* 5. POLICY GUARD & RECOVERY IMPACT */}
      <div className="policy-strip">
        <div className="policy-strip-item">
          <span className="atp-label">POLICY GUARD</span>
          <span style={{ color: 'var(--sage)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div className="status-dot" style={{ width: '6px', height: '6px', margin: 0 }}></div> BOUNDED AUTOMATION ACTIVE
          </span>
        </div>
        <div className="policy-strip-item">
          <span className="atp-label">MAX RETRIES</span>
          <span className="atp-value">3</span>
        </div>
        <div className="policy-strip-item">
          <span className="atp-label">WINDOW</span>
          <span className="atp-value">24 HOURS</span>
        </div>
        <div className="policy-strip-item">
          <span className="atp-label">RISK VETOES</span>
          <span className="atp-value" style={{ color: 'var(--rust)' }}>12</span>
        </div>
        <div className="policy-strip-item">
          <span className="atp-label">RETRY CEILINGS</span>
          <span className="atp-value" style={{ color: 'var(--gold)' }}>8</span>
        </div>
        <div className="policy-strip-item">
          <span className="atp-label">RETRY STORMS</span>
          <span className="atp-value" style={{ color: 'var(--sage)' }}>0</span>
        </div>
      </div>

      <section style={{ marginTop: '48px', padding: '32px 0', borderTop: '1px solid var(--border)' }}>
        <h3 className="atp-header" style={{ borderBottom: 'none', marginBottom: '16px' }}>RECOVERY IMPACT</h3>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: '48px', fontWeight: 600, color: 'var(--gold)', lineHeight: 1 }}>
              ₹{totalRecovered.toLocaleString()}
            </div>
            <div style={{ color: 'var(--muted)', fontSize: '12px', fontFamily: 'var(--font-mono)', marginTop: '8px' }}>RECOVERED</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '24px', color: 'var(--sage)' }}>{dynamicStats.recoveredCount} PAYMENTS RECOVERED</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '14px', color: 'var(--rust)', marginTop: '8px' }}>{dynamicStats.stoppedByLimit} PAYMENTS BLOCKED BY POLICY</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '14px', color: 'var(--rust)', marginTop: '4px' }}>{dynamicStats.notRecovered} PAYMENTS UNRECOVERED</div>
          </div>
        </div>
      </section>

    </div>
  );
};
