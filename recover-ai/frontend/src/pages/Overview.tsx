import React, { useLayoutEffect } from 'react';
import { RecoveryPipelineMap } from '../components/Pipeline/RecoveryPipelineMap';
import { RecoveryChart } from '../components/RecoveryChart';
import { LiveEventFeed } from '../components/Pipeline/LiveEventFeed';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { mockRecoveryBatch } from '../data/mockRecoveryData';
import { useRecoveryEventSimulator } from '../hooks/useRecoveryEventSimulator';
import { runEntranceAnimation } from '../animations/entranceAnimation';

export const Overview: React.FC = () => {
  const { eventLog, totalRecovered } = useRecoveryEventSimulator(true);
  
  useLayoutEffect(() => {
    runEntranceAnimation();
  }, []);

  return (
    <>
      <header className="page-header">
        <div>
          <h2 className="header-eyebrow">REVENUE RECOVERY</h2>
          <h1 className="header-title">Recover more revenue.<br/>Automatically.</h1>
          <p className="header-desc">
            RecoverAI identifies failed payments, predicts recovery potential, and recommends the next best action.
          </p>
        </div>
        <div className="header-meta">
          <div className="engine-status" style={{ justifyContent: 'flex-end', marginBottom: '8px' }}>
            <div className="status-dot"></div>
            ENGINE OPERATIONAL
          </div>
          <div className="env-label">DEMO / SIMULATED</div>
        </div>
      </header>

      {/* FINANCIAL SUMMARY */}
      <section className="financial-summary">
        <div className="metric-card">
          <div className="metric-label">Recovered</div>
          <div className="metric-value-hero">
             <AnimatedNumber value={totalRecovered} />
          </div>
          <div className="metric-label" style={{ color: 'var(--sage)' }}>+18.4%</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">At Risk</div>
          <div className="metric-value">₹{(mockRecoveryBatch.revenueAtRisk).toLocaleString()}</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Potential</div>
          <div className="metric-value">₹18,397</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Recovery Rate</div>
          <div className="metric-value">{mockRecoveryBatch.recoveryRate}%</div>
        </div>
      </section>

      {/* PIPELINE VISUALIZATION */}
      <section className="panel" style={{ padding: '32px 0 0 0', overflow: 'hidden' }}>
        <div style={{ padding: '0 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 className="panel-header" style={{ marginBottom: 0, borderBottom: 'none' }}>LIVE RECOVERY PIPELINE</h3>
          <div className="agent-live-indicator" style={{ marginBottom: 0 }}>
            <div className="status-dot"></div>
            LIVE 128 EVENTS
          </div>
        </div>
        <RecoveryPipelineMap />
      </section>

      {/* BOTTOM GRID */}
      <div className="dashboard-grid">
        <section className="panel">
          <h3 className="panel-header">RECOVERY PERFORMANCE</h3>
          <div className="chart-container">
            <RecoveryChart />
          </div>
        </section>

        <section className="panel">
          <h3 className="panel-header" style={{ marginBottom: 0, borderBottom: 'none' }}>RECOVERAI AGENT</h3>
          <LiveEventFeed logs={eventLog} />
        </section>
      </div>

      {/* RECOVERY OPPORTUNITIES LEDGER */}
      <section style={{ marginTop: '24px' }}>
        <h3 className="panel-header">RECOVERY OPPORTUNITIES</h3>
        <table className="ledger-table">
          <thead>
            <tr>
              <th className="ledger-th">Payment</th>
              <th className="ledger-th">Cause</th>
              <th className="ledger-th">Amount</th>
              <th className="ledger-th">Probability</th>
              <th className="ledger-th">Action</th>
              <th className="ledger-th">Status</th>
            </tr>
          </thead>
          <tbody>
            <tr className="ledger-row">
              <td className="ledger-td td-mono" style={{ color: 'var(--muted)' }}>pay_demo_001</td>
              <td className="ledger-td" style={{ color: 'var(--text)' }}>Bank timeout</td>
              <td className="ledger-td td-mono" style={{ color: 'var(--text)', fontWeight: 600 }}>₹2,499</td>
              <td className="ledger-td td-mono" style={{ color: 'var(--gold)' }}>91%</td>
              <td className="ledger-td" style={{ color: 'var(--muted)' }}>Retry in 5m</td>
              <td className="ledger-td"><span className="status-badge scheduled">Scheduled</span></td>
            </tr>
            <tr className="ledger-row">
              <td className="ledger-td td-mono" style={{ color: 'var(--muted)' }}>pay_demo_002</td>
              <td className="ledger-td" style={{ color: 'var(--rust)' }}>Insufficient funds</td>
              <td className="ledger-td td-mono" style={{ color: 'var(--text)', fontWeight: 600 }}>₹14,999</td>
              <td className="ledger-td td-mono" style={{ color: 'var(--gold)' }}>78%</td>
              <td className="ledger-td" style={{ color: 'var(--blue)' }}>Notify customer</td>
              <td className="ledger-td"><span className="status-badge notified">Notified</span></td>
            </tr>
            <tr className="ledger-row">
              <td className="ledger-td td-mono" style={{ color: 'var(--muted)' }}>pay_demo_003</td>
              <td className="ledger-td" style={{ color: 'var(--rust)' }}>Risk block</td>
              <td className="ledger-td td-mono" style={{ color: 'var(--text)', fontWeight: 600 }}>₹8,200</td>
              <td className="ledger-td td-mono" style={{ color: 'var(--rust)' }}>12%</td>
              <td className="ledger-td" style={{ color: 'var(--rust)' }}>Do not retry</td>
              <td className="ledger-td"><span className="status-badge blocked">Blocked</span></td>
            </tr>
          </tbody>
        </table>
      </section>
    </>
  );
};
