import React, { useState, useEffect } from 'react';
import { useRecoveryEventSimulator } from '../hooks/useRecoveryEventSimulator';
import { TransactionRow } from '../components/TransactionRow';
import { fetchPayments } from '../api/recoveryApi';

export const Transactions: React.FC = () => {
  const [payments, setPayments] = useState<any[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [totalPaymentsFound, setTotalPaymentsFound] = useState(0);

  const ITEMS_PER_PAGE = 20;

  useEffect(() => {
    let active = true;
    const loadPayments = async () => {
      try {
        const res = await fetchPayments(currentPage, ITEMS_PER_PAGE);
        if (active) {
          setPayments(res.payments);
          setTotalPages(res.pages);
          setTotalPaymentsFound(res.total);
          setLoading(false);
        }
      } catch (error) {
        console.error('Failed to load payments', error);
        if (active) setLoading(false);
      }
    };
    
    setLoading(true);
    loadPayments();
    
    const interval = setInterval(loadPayments, 5000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [currentPage]);

  const { totalRecovered, dynamicStats } = useRecoveryEventSimulator(true);

  return (
    <div style={{ maxWidth: '1500px', width: '100%', margin: '0 auto', padding: '36px 44px' }}>
      
      {/* 1. HEADER */}
      <header className="page-header" style={{ paddingBottom: '24px', borderBottom: 'none' }}>
        <div>
          <h2 className="header-eyebrow">LEDGER</h2>
          <h1 className="header-title">Recovery Operations</h1>
          <p className="header-desc">
            Failed payments, recovery decisions, and complete audit history.
          </p>
        </div>
        <div className="header-meta">
          <div className="engine-status" style={{ justifyContent: 'flex-end', margin: 0, marginBottom: '8px' }}>
            <div className="status-dot"></div>
            ENGINE OPERATIONAL
          </div>
          <div className="env-label" style={{ marginBottom: '16px' }}>DEMO / SIMULATED</div>
          <div style={{ fontSize: '11px', color: 'var(--text)', fontFamily: 'var(--font-mono)' }}>LIVE DB CONNECTION</div>
        </div>
      </header>

      {/* 2. FINANCIAL SUMMARY STRIP */}
      <div className="kpi-strip">
        <div className="kpi-block">
          <span className="kpi-label">FAILED</span>
          <span className="kpi-value">{dynamicStats.totalPayments}</span>
        </div>
        <div className="kpi-block">
          <span className="kpi-label">RECOVERABLE</span>
          <span className="kpi-value">{dynamicStats.attempted}</span>
        </div>
        <div className="kpi-block">
          <span className="kpi-label">RECOVERED</span>
          <span className="kpi-value" style={{ color: 'var(--gold)' }}>₹{totalRecovered.toLocaleString()}</span>
        </div>
        <div className="kpi-block">
          <span className="kpi-label">BLOCKED</span>
          <span className="kpi-value" style={{ color: 'var(--rust)' }}>{dynamicStats.stoppedByLimit}</span>
        </div>
        <div className="kpi-block">
          <span className="kpi-label">UNRECOVERED</span>
          <span className="kpi-value" style={{ color: 'var(--rust)' }}>₹{(dynamicStats.revenueAtRisk - totalRecovered).toLocaleString()}</span>
        </div>
        <div className="kpi-block">
          <span className="kpi-label">RECOVERY RATE</span>
          <span className="kpi-value" style={{ color: 'var(--sage)' }}>{dynamicStats.recoveryRate}%</span>
        </div>
      </div>

      <div style={{ fontSize: '11px', color: 'var(--muted)', fontFamily: 'var(--font-mono)', marginBottom: '16px', marginTop: '32px' }}>
        SHOWING {(currentPage - 1) * ITEMS_PER_PAGE + 1}–{Math.min(currentPage * ITEMS_PER_PAGE, totalPaymentsFound)} OF {totalPaymentsFound} PAYMENTS
      </div>

      {/* MAIN LEDGER TABLE */}
      <div className="panel" style={{ padding: 0, overflowX: 'auto', border: '1px solid var(--border)' }}>
        <table className="ledger-table">
          <thead>
            <tr>
              <th className="ledger-th">Payment</th>
              <th className="ledger-th">Amount</th>
              <th className="ledger-th">Method</th>
              <th className="ledger-th">Root Cause</th>
              <th className="ledger-th">Attempts</th>
              <th className="ledger-th">Rec. Prob</th>
              <th className="ledger-th">AI Action</th>
              <th className="ledger-th">Risk</th>
              <th className="ledger-th">Status</th>
            </tr>
          </thead>
          <tbody>
            {loading && payments.length === 0 ? (
              <tr>
                <td colSpan={9} style={{ padding: '64px', textAlign: 'center', color: 'var(--muted)' }}>
                  Loading...
                </td>
              </tr>
            ) : payments.length > 0 ? (
              payments.map(payment => (
                <TransactionRow key={payment.paymentId} payment={payment} onOverrideSuccess={() => {}} />
              ))
            ) : (
              <tr>
                <td colSpan={9} style={{ padding: '64px', textAlign: 'center', color: 'var(--muted)' }}>
                  <div style={{ marginBottom: '16px', fontWeight: 600, color: 'var(--text)', fontSize: '14px' }}>NO TRANSACTIONS FOUND</div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      
      {/* PAGINATION FOOTER */}
      {totalPaymentsFound > 0 && (
        <div className="pagination-footer">
          <div style={{ color: 'var(--muted)' }}>SHOWING {(currentPage - 1) * ITEMS_PER_PAGE + 1}–{Math.min(currentPage * ITEMS_PER_PAGE, totalPaymentsFound)} OF {totalPaymentsFound}</div>
          <div className="pagination-controls">
            <button 
              className="page-btn" 
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(p => p - 1)}
            >
              &lt; PREVIOUS
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <button 
                key={page}
                className={`page-btn ${currentPage === page ? 'active' : ''}`}
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </button>
            ))}
            <button 
              className="page-btn" 
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(p => p + 1)}
            >
              NEXT &gt;
            </button>
          </div>
        </div>
      )}

      {/* RECOVERY VALUE SUMMARY */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '32px', marginTop: '64px', borderTop: '1px solid var(--border)', paddingTop: '48px' }}>
         <div>
           <div className="ledger-header">RECOVERY VALUE</div>
           <div style={{ color: 'var(--muted)', fontSize: '12px' }}>Total financial impact of current operations.</div>
         </div>
         <div>
           <div className="ledger-header">AT RISK</div>
           <div className="td-mono" style={{ fontSize: '24px', color: 'var(--text)' }}>₹{dynamicStats.revenueAtRisk.toLocaleString()}</div>
         </div>
         <div>
           <div className="ledger-header">RECOVERED</div>
           <div className="td-mono" style={{ fontSize: '24px', color: 'var(--gold)' }}>₹{totalRecovered.toLocaleString()}</div>
         </div>
         <div>
           <div className="ledger-header">LOST</div>
           <div className="td-mono" style={{ fontSize: '24px', color: 'var(--rust)' }}>₹{(dynamicStats.revenueAtRisk - totalRecovered).toLocaleString()}</div>
         </div>
         <div>
           <div className="ledger-header">RECOVERY RATE</div>
           <div className="td-mono" style={{ fontSize: '24px', color: 'var(--sage)' }}>{dynamicStats.recoveryRate}%</div>
         </div>
      </div>

    </div>
  );
};
