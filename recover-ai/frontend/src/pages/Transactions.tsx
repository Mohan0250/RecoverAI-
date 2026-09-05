import React, { useState, useMemo } from 'react';
import { mockLedgerData } from '../data/mockRecoveryData';
import { useRecoveryEventSimulator } from '../hooks/useRecoveryEventSimulator';
import { TransactionRow } from '../components/TransactionRow';
import type { PaymentEvent, PaymentStatus, ReasoningStep } from '../types/recovery';

export const Transactions: React.FC = () => {
  const { activeEvents } = useRecoveryEventSimulator(true);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [causeFilter, setCauseFilter] = useState('ALL');
  const [sortOrder, setSortOrder] = useState('NEWEST');
  const [currentPage, setCurrentPage] = useState(1);

  const ITEMS_PER_PAGE = 20;

  const handleClearFilters = () => {
    setSearchQuery('');
    setStatusFilter('ALL');
    setCauseFilter('ALL');
    setSortOrder('NEWEST');
    setCurrentPage(1);
  };

  const combinedData = useMemo(() => {
    const liveMapped: PaymentEvent[] = activeEvents.map(evt => {
      const trace: ReasoningStep[] = [];
      const timestamp = new Date(evt.startTime).toISOString();
      
      trace.push({ agent: 'WEBHOOK', output: 'Payment event received.', reasoning: 'Incoming webhook.', timestamp });
      
      if (evt.currentStage !== 'WEBHOOK') {
        trace.push({ agent: 'FAILURE CLASSIFIER', output: evt.rootCause, reasoning: 'Classification confidence: HIGH.', timestamp });
      }
      if (['PREDICTOR', 'AGENT', 'RISK_GUARD', 'BRANCH', 'OUTCOME', 'DASHBOARD'].includes(evt.currentStage)) {
        trace.push({ agent: 'RECOVERY PREDICTOR', output: `${evt.recoveryProbability}% recovery probability`, reasoning: 'Model evaluation of similar patterns.', timestamp });
      }
      if (['AGENT', 'RISK_GUARD', 'BRANCH', 'OUTCOME', 'DASHBOARD'].includes(evt.currentStage)) {
        trace.push({ agent: 'AI RECOVERY AGENT', output: evt.recommendedAction, reasoning: 'Optimal action identified.', timestamp });
      }
      if (['RISK_GUARD', 'BRANCH', 'OUTCOME', 'DASHBOARD'].includes(evt.currentStage)) {
        trace.push({ agent: 'RISK GUARD', output: evt.isBlockedByRisk ? 'VETOED' : 'APPROVED', reasoning: evt.isBlockedByRisk ? 'Risk limit exceeded.' : 'Within policy bounds.', timestamp });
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

  const filteredAndSorted = useMemo(() => {
    let result = combinedData;

    if (searchQuery) {
      result = result.filter(p => p.payment_id.toLowerCase().includes(searchQuery.toLowerCase()));
    }

    if (statusFilter !== 'ALL') {
      result = result.filter(p => {
         if (statusFilter === 'UNRECOVERED') return (p.status as string) === 'unrecovered' || (p.status as string) === 'failed';
         return p.status.toLowerCase() === statusFilter.toLowerCase();
      });
    }

    if (causeFilter !== 'ALL') {
      result = result.filter(p => p.root_cause.toLowerCase() === causeFilter.toLowerCase());
    }

    result = [...result].sort((a, b) => {
      if (sortOrder === 'HIGHEST_AMOUNT') return b.amount - a.amount;
      if (sortOrder === 'HIGHEST_PROB') return b.recovery_probability - a.recovery_probability;
      if (sortOrder === 'LOWEST_PROB') return a.recovery_probability - b.recovery_probability;
      // NEWEST
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });

    return result;
  }, [combinedData, searchQuery, statusFilter, causeFilter, sortOrder]);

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

    const revenueAtRisk = 239000 + (totalPayments - 128) * 5000;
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

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / ITEMS_PER_PAGE));
  const paginatedData = filteredAndSorted.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const filtersActive = searchQuery !== '' || statusFilter !== 'ALL' || causeFilter !== 'ALL' || sortOrder !== 'NEWEST';
  
  const { totalRecovered } = useRecoveryEventSimulator(true);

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
          <div style={{ fontSize: '11px', color: 'var(--text)', fontFamily: 'var(--font-mono)' }}>LAST BATCH <span style={{ color: 'var(--muted)' }}>20 payments</span></div>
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

      {/* 3. FILTERS ACTIVE BANNER */}
      {filtersActive && (
        <div className="filter-active-banner">
          <div>
            <span style={{ color: 'var(--muted)' }}>FILTERS ACTIVE:</span>
            {statusFilter !== 'ALL' && <span style={{ marginLeft: '12px' }}>STATUS: {statusFilter}</span>}
            {causeFilter !== 'ALL' && <span style={{ marginLeft: '12px' }}>CAUSE: {causeFilter}</span>}
            {searchQuery !== '' && <span style={{ marginLeft: '12px' }}>SEARCH: "{searchQuery}"</span>}
          </div>
          <button style={{ color: 'var(--rust)', textDecoration: 'underline', cursor: 'pointer' }} onClick={handleClearFilters}>
            CLEAR FILTERS
          </button>
        </div>
      )}

      {/* 4. OPERATIONS BAR */}
      <div className="ops-bar">
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <input 
            className="ops-input"
            type="text" 
            placeholder="Search payment ID..." 
            value={searchQuery}
            onChange={e => { setSearchQuery(e.target.value); setCurrentPage(1); }}
            style={{ width: '250px' }}
          />
        </div>

        <div className="ops-filters">
          <select className="ops-select" value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setCurrentPage(1); }}>
            <option value="ALL">Status: All</option>
            <option value="PROCESSING">Processing</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="RECOVERED">Recovered</option>
            <option value="NOTIFIED">Notified</option>
            <option value="BLOCKED">Blocked</option>
            <option value="UNRECOVERED">Unrecovered</option>
          </select>

          <select className="ops-select" value={causeFilter} onChange={e => { setCauseFilter(e.target.value); setCurrentPage(1); }}>
            <option value="ALL">Cause: All</option>
            <option value="BANK TIMEOUT">Bank timeout</option>
            <option value="INSUFFICIENT FUNDS">Insufficient funds</option>
            <option value="ISSUER DECLINE">Issuer decline</option>
            <option value="NETWORK TIMEOUT">Network timeout</option>
            <option value="RISK BLOCK">Risk block</option>
          </select>

          <select className="ops-select" value={sortOrder} onChange={e => { setSortOrder(e.target.value); setCurrentPage(1); }}>
            <option value="NEWEST">Sort: Newest</option>
            <option value="HIGHEST_AMOUNT">Highest amount</option>
            <option value="HIGHEST_PROB">Highest recovery probability</option>
            <option value="LOWEST_PROB">Lowest recovery probability</option>
          </select>
        </div>
      </div>

      <div style={{ fontSize: '11px', color: 'var(--muted)', fontFamily: 'var(--font-mono)', marginBottom: '16px' }}>
        SHOWING {(currentPage - 1) * ITEMS_PER_PAGE + 1}–{Math.min(currentPage * ITEMS_PER_PAGE, filteredAndSorted.length)} OF {filteredAndSorted.length} PAYMENTS
      </div>

      {/* 5. LIVE PROCESSING BAR */}
      {activeEvents.length > 0 && (
        <div className="live-batch-bar" style={{ borderColor: 'var(--sage)' }}>
          <div style={{ color: 'var(--sage)', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
            <div className="status-dot"></div> LIVE BATCH PROCESSING
          </div>
          <div style={{ color: 'var(--muted)' }}>Payment: <span style={{ color: 'var(--text)' }}>{activeEvents[0].id}</span></div>
          <div style={{ color: 'var(--muted)' }}>Stage: <span style={{ color: 'var(--text)' }}>{activeEvents[0].currentStage.replace('_', ' ')}</span></div>
          <div style={{ color: 'var(--muted)', marginLeft: 'auto' }}>PROGRESS: <span style={{ color: 'var(--text)' }}>{activeEvents.length} / 20</span></div>
        </div>
      )}

      {/* 6. MAIN LEDGER TABLE */}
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
            {paginatedData.length > 0 ? (
              paginatedData.map(payment => (
                <TransactionRow key={payment.payment_id} payment={payment} isLive={(payment as any).isLive} />
              ))
            ) : (
              <tr>
                <td colSpan={9} style={{ padding: '64px', textAlign: 'center', color: 'var(--muted)' }}>
                  <div style={{ marginBottom: '16px', fontWeight: 600, color: 'var(--text)', fontSize: '14px' }}>NO TRANSACTIONS FOUND</div>
                  <div style={{ marginBottom: '24px' }}>No payments match the current filters.</div>
                  <button className="override-btn" onClick={handleClearFilters}>CLEAR FILTERS</button>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      
      {/* 7. PAGINATION FOOTER */}
      {filteredAndSorted.length > 0 && (
        <div className="pagination-footer">
          <div style={{ color: 'var(--muted)' }}>SHOWING {(currentPage - 1) * ITEMS_PER_PAGE + 1}–{Math.min(currentPage * ITEMS_PER_PAGE, filteredAndSorted.length)} OF {filteredAndSorted.length}</div>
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

      {/* 8. RECOVERY VALUE SUMMARY */}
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
