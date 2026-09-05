import React, { useState } from 'react';
import { mockLedgerData } from '../data/mockRecoveryData';

export const Transactions: React.FC = () => {
  const [filter, setFilter] = useState('All');

  const filteredData = filter === 'All' 
    ? mockLedgerData 
    : mockLedgerData.filter(d => d.status.toLowerCase() === filter.toLowerCase());

  return (
    <>
      <header className="page-header">
        <div>
          <h2 className="header-eyebrow">LEDGER</h2>
          <h1 className="header-title">Transactions</h1>
        </div>
      </header>

      <div style={{ display: 'flex', gap: '16px', marginTop: '32px', marginBottom: '24px' }}>
        <select 
          style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text)', padding: '8px 12px', borderRadius: '4px' }}
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="All">All Statuses</option>
          <option value="processing">Processing</option>
          <option value="recovered">Recovered</option>
          <option value="blocked">Blocked</option>
          <option value="notified">Notified</option>
        </select>
        
        <input 
          type="text" 
          placeholder="Search Payment ID..." 
          style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text)', padding: '8px 12px', borderRadius: '4px', width: '250px' }}
        />
      </div>

      <div className="panel" style={{ padding: 0 }}>
        <table className="ledger-table">
          <thead>
            <tr>
              <th className="ledger-th">Payment ID</th>
              <th className="ledger-th">Amount</th>
              <th className="ledger-th">Method</th>
              <th className="ledger-th">Root Cause</th>
              <th className="ledger-th">Attempts</th>
              <th className="ledger-th">Rec. Prob</th>
              <th className="ledger-th">Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.map(payment => (
              <tr key={payment.payment_id} className="ledger-row">
                <td className="ledger-td td-mono" style={{ color: 'var(--muted)' }}>{payment.payment_id}</td>
                <td className="ledger-td td-mono" style={{ color: 'var(--text)', fontWeight: 600 }}>₹{payment.amount.toLocaleString()}</td>
                <td className="ledger-td" style={{ color: 'var(--muted)' }}>{payment.payment_method}</td>
                <td className="ledger-td" style={{ color: 'var(--text)' }}>{payment.root_cause}</td>
                <td className="ledger-td td-mono" style={{ color: 'var(--muted)' }}>{payment.attempts}</td>
                <td className="ledger-td td-mono" style={{ color: 'var(--gold)' }}>{payment.recovery_probability}%</td>
                <td className="ledger-td">
                  <span className={`status-badge ${payment.status === 'processing' ? 'scheduled' : payment.status === 'recovered' ? 'success' : payment.status === 'blocked' ? 'blocked' : 'notified'}`}>
                    {payment.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};
