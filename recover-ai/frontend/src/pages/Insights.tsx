import React, { useLayoutEffect, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { mockChartData } from '../data/mockRecoveryData';
import { useSimulation } from '../context/RecoverySimulationContext';
import gsap from 'gsap';

const failureCauses = [
  { name: 'BANK TIMEOUT', count: 42, risk: 28400, prob: 91, recovered: 24100 },
  { name: 'INSUFFICIENT FUNDS', count: 31, risk: 18200, prob: 78, recovered: 11900 },
  { name: 'ISSUER DECLINE', count: 19, risk: 9800, prob: 64, recovered: 5200 },
  { name: 'RISK BLOCK', count: 8, risk: 7500, prob: 12, recovered: 0 },
];

const actionPerformance = [
  { action: 'Retry', attempts: 54, recovered: 42, rate: 77.8, rev: 82400 },
  { action: 'Notify', attempts: 31, recovered: 18, rate: 58.1, rev: 41200 },
  { action: 'Alternative method', attempts: 18, recovered: 11, rate: 61.1, rev: 28900 },
  { action: 'Blocked', attempts: 12, recovered: 0, rate: 0, rev: 0 },
];

const paymentMethodPerformance = [
  { method: 'UPI', attempts: 64, recovered: 52, rate: 81.2, rev: 92400 },
  { method: 'Cards', attempts: 22, recovered: 11, rate: 50.0, rev: 45000 },
  { method: 'Netbanking', attempts: 11, recovered: 6, rate: 54.5, rev: 31000 },
  { method: 'Wallet', attempts: 6, recovered: 2, rate: 33.3, rev: 8020 },
];

const unrecoveredDetailed = [
  { id: 'pay_demo_007', amount: 18500, reason: 'Risk guard blocked further retry', attempts: '3 / 3 attempts' },
  { id: 'pay_demo_012', amount: 14999, reason: 'Insufficient funds', attempts: '3 / 3 attempts' },
  { id: 'pay_demo_018', amount: 8200, reason: 'Issuer decline', attempts: 'Alternative method unavailable' },
];

export const Insights: React.FC = () => {
  const { activeEvents, totalRecovered } = useSimulation();

  useLayoutEffect(() => {
    const tl = gsap.timeline();
    gsap.set('.insights-grid > *', { opacity: 0, y: 20 });
    tl.to('.insights-grid > *', { opacity: 1, y: 0, duration: 0.5, stagger: 0.1, ease: 'power2.out' });
  }, []);

  const dynamicStats = useMemo(() => {
    let recoveredCount = 71; // base
    let attempted = 103; // base
    let totalPayments = 128; // base
    let notRecovered = 32; // base
    let stoppedByLimit = 8; // base
    
    // Add live events data
    activeEvents.forEach(evt => {
       if (evt.currentStage === 'DASHBOARD' || evt.currentStage === 'OUTCOME') {
          attempted++;
          totalPayments++;
          if (evt.outcomeStatus === 'RECOVERED') {
             recoveredCount++;
          } else if (evt.outcomeStatus === 'BLOCKED') {
             stoppedByLimit++;
             notRecovered++;
          } else {
             notRecovered++;
          }
       }
    });

    const revenueAtRisk = 239000 + (totalPayments - 128) * 5000; // rough demo scaling
    const recoveryRate = Math.round((recoveredCount / Math.max(attempted, 1)) * 100);

    return {
      totalPayments,
      attempted,
      recoveredCount,
      notRecovered,
      stoppedByLimit,
      revenueAtRisk,
      recoveryRate
    };
  }, [activeEvents]);

  return (
    <div style={{ maxWidth: '1500px', width: '100%', margin: '0 auto' }}>
      {/* 1. HEADER */}
      <header className="page-header" style={{ paddingBottom: '24px', borderBottom: 'none' }}>
        <div>
          <h2 className="header-eyebrow">ANALYTICS</h2>
          <h1 className="header-title">Recovery Intelligence</h1>
          <p className="header-desc">
            Understand where failed revenue is being recovered, where recovery stops, and why.
          </p>
        </div>
        <div className="header-meta" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
          <div style={{ fontSize: '11px', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Period</div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <span className="status-badge" style={{ color: 'var(--muted)', borderColor: 'var(--border)' }}>Last 24h</span>
            <span className="status-badge" style={{ color: 'var(--gold)', borderColor: 'var(--gold)' }}>7 Days</span>
            <span className="status-badge" style={{ color: 'var(--muted)', borderColor: 'var(--border)' }}>30 Days</span>
          </div>
        </div>
      </header>

      <div className="insights-grid">
        
        {/* 2. EXECUTIVE METRICS */}
        <section className="insights-section">
          <div className="financial-summary">
            <div className="metric-card">
              <div className="metric-label">Revenue Recovered</div>
              <div className="metric-value-hero">₹{totalRecovered.toLocaleString()}</div>
              <div className="metric-label" style={{ color: 'var(--sage)' }}>+18.4%</div>
            </div>
            <div className="metric-card">
              <div className="metric-label">Revenue At Risk</div>
              <div className="metric-value">₹{dynamicStats.revenueAtRisk.toLocaleString()}</div>
            </div>
            <div className="metric-card">
              <div className="metric-label">Recovery Rate</div>
              <div className="metric-value">{dynamicStats.recoveryRate}%</div>
              <div className="metric-label" style={{ color: 'var(--muted)', marginTop: '4px' }}>Potential: ₹18,397</div>
            </div>
            <div className="metric-card">
              <div className="metric-label">Unrecovered</div>
              <div className="metric-value">₹{(dynamicStats.revenueAtRisk - totalRecovered).toLocaleString()}</div>
            </div>
          </div>
        </section>

        {/* 3. RECOVERY FUNNEL */}
        <section className="insights-section">
          <h3 className="panel-header" style={{ marginBottom: 0, borderBottom: 'none' }}>BATCH RECOVERY FUNNEL</h3>
          <div className="funnel-container">
            <div className="funnel-connector-line"></div>
            
            <div className="funnel-stage">
              <span className="funnel-stage-label">FAILED PAYMENTS</span>
              <span className="funnel-stage-value">{dynamicStats.totalPayments}</span>
            </div>
            <div className="funnel-stage">
              <span className="funnel-stage-label">ELIGIBLE FOR RECOVERY</span>
              <span className="funnel-stage-value">{dynamicStats.attempted}</span>
            </div>
            <div className="funnel-stage">
              <span className="funnel-stage-label">RECOVERY ATTEMPTED</span>
              <span className="funnel-stage-value">{dynamicStats.attempted}</span>
            </div>
            <div className="funnel-stage" style={{ backgroundColor: 'var(--surface-raised)', border: '1px solid var(--gold)', borderRadius: '4px', padding: '16px' }}>
              <span className="funnel-stage-label" style={{ color: 'var(--gold)' }}>RECOVERED</span>
              <span className="funnel-stage-value" style={{ color: 'var(--gold)' }}>{dynamicStats.recoveredCount}</span>
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '32px', marginTop: '16px', paddingLeft: '16px' }}>
            <div>
              <div className="funnel-stage-label">NOT RECOVERED</div>
              <div className="td-mono">{dynamicStats.notRecovered}</div>
            </div>
            <div>
              <div className="funnel-stage-label">STOPPED BY POLICY</div>
              <div className="td-mono">{dynamicStats.stoppedByLimit}</div>
            </div>
          </div>
        </section>

        {/* 4. RECOVERY PERFORMANCE */}
        <section className="insights-section">
          <div className="insights-row">
            <div className="panel" style={{ padding: '24px 24px 0 24px' }}>
              <h3 className="panel-header" style={{ marginBottom: '16px' }}>RECOVERED VS LOST REVENUE</h3>
              <div className="chart-container" style={{ height: '380px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={mockChartData} margin={{ top: 20, right: 0, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                    <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} tickFormatter={(val) => `₹${val/1000}k`} />
                    <Tooltip 
                      cursor={{ fill: 'var(--surface-hover)' }}
                      contentStyle={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '4px', color: '#fff' }} 
                      formatter={(value: any, name: any) => [`₹${Number(value).toLocaleString()}`, String(name).charAt(0).toUpperCase() + String(name).slice(1)]}
                    />
                    <Bar dataKey="recovered" fill="var(--gold)" radius={[2, 2, 0, 0]} name="Recovered" stackId="a" />
                    <Bar dataKey="lost" fill="var(--rust)" radius={[2, 2, 0, 0]} name="Lost" stackId="a" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="panel">
              <h3 className="panel-header">RECOVERY OUTCOMES</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
                  <span style={{ color: 'var(--sage)' }}>Recovered</span>
                  <span className="td-mono">{dynamicStats.recoveredCount}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
                  <span style={{ color: 'var(--gold)' }}>Scheduled</span>
                  <span className="td-mono">12</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
                  <span style={{ color: 'var(--muted)' }}>Not recovered</span>
                  <span className="td-mono">{dynamicStats.notRecovered}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
                  <span style={{ color: 'var(--rust)' }}>Blocked</span>
                  <span className="td-mono">8</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
                  <span style={{ color: 'var(--rust)' }}>Stopped by retry limit</span>
                  <span className="td-mono">{dynamicStats.stoppedByLimit}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. FAILURE INTELLIGENCE */}
        <section className="insights-section">
          <h3 className="panel-header" style={{ marginBottom: 0, borderBottom: 'none' }}>WHERE REVENUE IS GETTING STUCK</h3>
          <div style={{ overflowX: 'auto' }}>
            <table className="ledger-table">
              <thead>
                <tr>
                  <th className="ledger-th">Failure Cause</th>
                  <th className="ledger-th">Count</th>
                  <th className="ledger-th">Revenue At Risk</th>
                  <th className="ledger-th">Recovery Probability</th>
                  <th className="ledger-th">Recovered Revenue</th>
                </tr>
              </thead>
              <tbody>
                {failureCauses.map((cause, idx) => (
                  <tr key={idx} className="ledger-row">
                    <td className="ledger-td" style={{ color: 'var(--text)' }}>{cause.name}</td>
                    <td className="ledger-td td-mono">{cause.count}</td>
                    <td className="ledger-td td-mono">₹{cause.risk.toLocaleString()}</td>
                    <td className="ledger-td td-mono" style={{ color: cause.prob > 50 ? 'var(--gold)' : 'var(--rust)' }}>{cause.prob}%</td>
                    <td className="ledger-td td-mono">₹{cause.recovered.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 6. ACTION & PAYMENT METHOD PERFORMANCE */}
        <section className="insights-section">
          <div className="insights-row" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <div>
              <h3 className="panel-header" style={{ marginBottom: 0, borderBottom: 'none' }}>WHICH ACTIONS WORK?</h3>
              <div style={{ overflowX: 'auto' }}>
                <table className="ledger-table">
                  <thead>
                    <tr>
                      <th className="ledger-th">Action</th>
                      <th className="ledger-th">Attempts</th>
                      <th className="ledger-th">Recovered</th>
                      <th className="ledger-th">Rate</th>
                      <th className="ledger-th">Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {actionPerformance.map((action, idx) => (
                      <tr key={idx} className="ledger-row">
                        <td className="ledger-td" style={{ color: 'var(--text)' }}>{action.action}</td>
                        <td className="ledger-td td-mono">{action.attempts}</td>
                        <td className="ledger-td td-mono">{action.recovered}</td>
                        <td className="ledger-td td-mono">{action.rate}%</td>
                        <td className="ledger-td td-mono">₹{action.rev.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <h3 className="panel-header" style={{ marginBottom: 0, borderBottom: 'none' }}>RECOVERY BY PAYMENT METHOD</h3>
              <div style={{ overflowX: 'auto' }}>
                <table className="ledger-table">
                  <thead>
                    <tr>
                      <th className="ledger-th">Method</th>
                      <th className="ledger-th">Attempts</th>
                      <th className="ledger-th">Recovered</th>
                      <th className="ledger-th">Rate</th>
                      <th className="ledger-th">Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paymentMethodPerformance.map((method, idx) => (
                      <tr key={idx} className="ledger-row">
                        <td className="ledger-td" style={{ color: 'var(--text)' }}>{method.method}</td>
                        <td className="ledger-td td-mono">{method.attempts}</td>
                        <td className="ledger-td td-mono">{method.recovered}</td>
                        <td className="ledger-td td-mono">{method.rate}%</td>
                        <td className="ledger-td td-mono">₹{method.rev.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* 7. STOPPING RULE & 8. RECOVERY GUARD */}
        <section className="insights-section">
          <div className="insights-row" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <div className="policy-panel" style={{ borderColor: 'var(--rust)' }}>
              <div>
                <div style={{ fontSize: '11px', color: 'var(--muted)', letterSpacing: '0.1em', marginBottom: '8px' }}>RECOVERY POLICY</div>
                <h3 style={{ color: 'var(--rust)', fontSize: '18px', fontWeight: 600 }}>Maximum retries: 3</h3>
                <div style={{ color: 'var(--text)', fontSize: '14px', marginTop: '4px' }}>Time window: 24 hours</div>
              </div>

              <div style={{ padding: '16px', backgroundColor: 'var(--ink)', borderRadius: '4px', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '11px', color: 'var(--muted)', letterSpacing: '0.1em', marginBottom: '8px' }}>CURRENT BATCH</div>
                <div style={{ color: 'var(--text)', fontSize: '13px' }}>
                  <strong>8 payments</strong> reached retry ceiling. No further retries will be attempted.
                </div>
                <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
                  <span className="status-badge">1 / 3</span>
                  <span className="status-badge">2 / 3</span>
                  <span className="status-badge" style={{ color: 'var(--rust)', borderColor: 'var(--rust)' }}>3 / 3</span>
                </div>
              </div>

              <div className="status-badge" style={{ alignSelf: 'flex-start', color: 'var(--rust)', borderColor: 'var(--rust)' }}>POLICY ENFORCED</div>
            </div>

            <div className="policy-panel" style={{ borderColor: 'var(--sage)' }}>
              <div>
                <div style={{ fontSize: '11px', color: 'var(--muted)', letterSpacing: '0.1em', marginBottom: '8px' }}>RECOVERY GUARD</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--sage)', fontWeight: 600, fontSize: '14px' }}>
                  <div className="status-dot"></div> POLICY ENGINE ACTIVE
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '8px' }}>
                <div className="policy-metric-row">
                  <span style={{ color: 'var(--muted)', fontSize: '13px' }}>Risk vetoes</span>
                  <span className="policy-metric-value" style={{ color: 'var(--rust)' }}>12</span>
                </div>
                <div className="policy-metric-row">
                  <span style={{ color: 'var(--muted)', fontSize: '13px' }}>Retry ceilings reached</span>
                  <span className="policy-metric-value" style={{ color: 'var(--gold)' }}>8</span>
                </div>
                <div className="policy-metric-row">
                  <span style={{ color: 'var(--muted)', fontSize: '13px' }}>Retry storms prevented</span>
                  <span className="policy-metric-value" style={{ color: 'var(--sage)' }}>0</span>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 'auto' }}>
                <span className="status-badge" style={{ color: 'var(--sage)', borderColor: 'var(--sage)' }}>BOUNDED AUTOMATION</span>
                <span className="env-label" style={{ color: 'var(--muted)' }}>DEMO / SIMULATED</span>
              </div>
            </div>
          </div>
        </section>

        {/* 9. UNRECOVERED REVENUE */}
        <section className="insights-section">
          <h3 className="panel-header" style={{ marginBottom: 0, borderBottom: 'none' }}>REVENUE NOT RECOVERED</h3>
          <div style={{ overflowX: 'auto' }}>
            <table className="ledger-table">
              <thead>
                <tr>
                  <th className="ledger-th">Payment ID</th>
                  <th className="ledger-th">Amount</th>
                  <th className="ledger-th">Why It Was Not Recovered</th>
                  <th className="ledger-th">Status</th>
                </tr>
              </thead>
              <tbody>
                {unrecoveredDetailed.map((row, idx) => (
                  <tr key={idx} className="ledger-row">
                    <td className="ledger-td td-mono" style={{ color: 'var(--text)' }}>{row.id}</td>
                    <td className="ledger-td td-mono">₹{row.amount.toLocaleString()}</td>
                    <td className="ledger-td" style={{ color: 'var(--muted)' }}>{row.reason}</td>
                    <td className="ledger-td td-mono" style={{ color: 'var(--rust)' }}>{row.attempts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 10. LATEST BATCH */}
        <section className="insights-section">
          <h3 className="panel-header" style={{ marginBottom: 0, borderBottom: 'none' }}>LATEST RECOVERY BATCH</h3>
          <div className="terminal-panel">
            <div className="terminal-row">
              <span>Batch ID:</span>
              <strong>batch_demo_2026_09_06</strong>
            </div>
            <div className="terminal-row">
              <span>Input:</span>
              <strong>128 failed payments</strong>
            </div>
            <div className="terminal-row">
              <span>Started:</span>
              <strong>01:32</strong>
            </div>
            <div className="terminal-row">
              <span>Progress:</span>
              <strong>103 / 128 attempted</strong>
            </div>
            <div className="terminal-row">
              <span>Recovered Count:</span>
              <strong>71</strong>
            </div>
            <div className="terminal-row">
              <span>Revenue Recovered:</span>
              <strong>₹1,76,420</strong>
            </div>
            <div className="terminal-row" style={{ marginTop: '16px', borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
              <span>Status:</span>
              <strong style={{ color: 'var(--sage)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div className="status-dot"></div> PROCESSING
              </strong>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
};
