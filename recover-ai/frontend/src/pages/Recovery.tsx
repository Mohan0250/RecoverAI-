import React from 'react';
import { mockRecoveryBatch } from '../data/mockRecoveryData';

export const Recovery: React.FC = () => {
  return (
    <>
      <header className="page-header">
        <div>
          <h2 className="header-eyebrow">RECOVERY OPERATIONS</h2>
          <h1 className="header-title">Agent Decision Feed</h1>
        </div>
      </header>

      {/* Temp structural placeholder that looks decent with new CSS */}
      <section className="panel" style={{ marginTop: '32px' }}>
        <h3 className="panel-header">Batch Summary</h3>
        <div style={{ display: 'flex', gap: '48px', fontFamily: 'var(--font-mono)' }}>
          <div>
            <div style={{ fontSize: '10px', color: 'var(--muted)', marginBottom: '4px' }}>ATTEMPTED</div>
            <div style={{ fontSize: '24px', color: 'var(--text)' }}>{mockRecoveryBatch.attempted}</div>
          </div>
          <div>
            <div style={{ fontSize: '10px', color: 'var(--muted)', marginBottom: '4px' }}>RECOVERED</div>
            <div style={{ fontSize: '24px', color: 'var(--sage)' }}>{mockRecoveryBatch.recovered}</div>
          </div>
          <div>
            <div style={{ fontSize: '10px', color: 'var(--muted)', marginBottom: '4px' }}>NOT RECOVERED</div>
            <div style={{ fontSize: '24px', color: 'var(--rust)' }}>{mockRecoveryBatch.notRecovered}</div>
          </div>
        </div>
      </section>
      
      <section style={{ marginTop: '32px' }}>
        <h3 className="panel-header">RECOVERY DECISIONS</h3>
        <div className="panel" style={{ padding: 0 }}>
          <table className="ledger-table">
            <thead>
              <tr>
                <th className="ledger-th">Payment ID</th>
                <th className="ledger-th">Root Cause</th>
                <th className="ledger-th">Action</th>
                <th className="ledger-th">Agent</th>
                <th className="ledger-th">Amount</th>
                <th className="ledger-th">Status</th>
              </tr>
            </thead>
            <tbody>
              {/* Dummy row */}
              <tr className="ledger-row" style={{ cursor: 'pointer' }}>
                <td className="ledger-td td-mono" style={{ color: 'var(--muted)' }}>pay_demo_001</td>
                <td className="ledger-td" style={{ color: 'var(--text)' }}>Bank timeout</td>
                <td className="ledger-td" style={{ color: 'var(--text)', fontWeight: 500 }}>Retry in 5m</td>
                <td className="ledger-td" style={{ color: 'var(--muted)' }}>Recovery Agent</td>
                <td className="ledger-td td-mono" style={{ color: 'var(--text)' }}>₹2,499</td>
                <td className="ledger-td"><span className="status-badge scheduled">Scheduled</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
};
