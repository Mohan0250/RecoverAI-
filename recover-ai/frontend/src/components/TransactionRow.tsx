import React, { useState, useEffect, useRef } from 'react';

import { fetchPaymentDetails, submitHumanReview } from '../api/recoveryApi';

export const TransactionRow: React.FC<{ payment: any, onOverrideSuccess: () => void }> = ({ payment, onOverrideSuccess }) => {
  const [expanded, setExpanded] = useState(false);
  const [auditTrace, setAuditTrace] = useState<any[]>([]);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [overrideState, setOverrideState] = useState<{action: string, old: string} | null>(null);
  
  const rowRef = useRef<HTMLTableRowElement>(null);

  useEffect(() => {
    if (expanded && auditTrace.length === 0) {
      const loadDetails = async () => {
        setLoadingDetails(true);
        try {
          const res = await fetchPaymentDetails(payment.paymentId);
          setAuditTrace(res.auditTrace || []);
          const reviewEvent = res.auditTrace?.find((a: any) => a.stage === 'HUMAN_REVIEW');
          if (reviewEvent) {
            setOverrideState({ action: reviewEvent.metadata.new, old: reviewEvent.metadata.previous });
          }
        } catch (error) {
          console.error('Failed to load audit trace', error);
        } finally {
          setLoadingDetails(false);
        }
      };
      loadDetails();
    }
  }, [expanded, payment.paymentId]);

  const getStatusClass = (status: string) => {
    switch (status.toLowerCase()) {
      case 'recovered': return 'success';
      case 'scheduled': return 'scheduled';
      case 'notified': return 'notified';
      case 'blocked': return 'blocked';
      case 'processing': return 'scheduled';
      case 'unrecovered': return 'blocked';
      default: return '';
    }
  };

  const isRiskBlocked = payment.riskDecision === 'VETOED';
  const isCeilingReached = payment.attempts >= payment.maxAttempts;

  const handleOverride = async (decision: string) => {
    try {
      await submitHumanReview(payment.paymentId, decision, 'Manual override — DEMO');
      setOverrideState({ action: decision, old: payment.recommendedAction });
      const res = await fetchPaymentDetails(payment.paymentId);
      setAuditTrace(res.auditTrace || []);
      onOverrideSuccess();
    } catch (error) {
      console.error('Failed to submit review', error);
    }
  };

  // Render per-stage audit detail using actual engine metadata — no fabrication
  const renderStageDetail = (step: any) => {
    const m = step.metadata || {};
    switch (step.stage) {
      case 'WEBHOOK':
        return (
          <>
            <div className="trace-body"><span style={{ color: 'var(--muted)', display: 'inline-block', width: '130px' }}>Amount:</span><span className="td-mono">₹{(m.amount || 0).toLocaleString()}</span></div>
            <div className="trace-body"><span style={{ color: 'var(--muted)', display: 'inline-block', width: '130px' }}>Method:</span><span>{m.method}</span></div>
            <div className="trace-body"><span style={{ color: 'var(--muted)', display: 'inline-block', width: '130px' }}>Failure Code:</span><span className="td-mono">{m.failureReason}</span></div>
            <div className="trace-body"><span style={{ color: 'var(--muted)', display: 'inline-block', width: '130px' }}>Attempts:</span><span className="td-mono">{m.attempts} / {m.maxAttempts}</span></div>
          </>
        );
      case 'CLASSIFIER':
        return (
          <>
            <div className="trace-body"><span style={{ color: 'var(--muted)', display: 'inline-block', width: '130px' }}>Root Cause:</span><span className="trace-highlight">{m.rootCause}</span></div>
            <div className="trace-body"><span style={{ color: 'var(--muted)', display: 'inline-block', width: '130px' }}>Confidence:</span><span style={{ color: m.confidence === 'HIGH' ? 'var(--sage)' : m.confidence === 'MEDIUM' ? 'var(--gold)' : 'var(--rust)' }}>{m.confidence}</span></div>
            <div className="trace-body"><span style={{ color: 'var(--muted)', display: 'inline-block', width: '130px' }}>Input Code:</span><span className="td-mono" style={{ color: 'var(--muted)' }}>{m.inputFailureReason}</span></div>
          </>
        );
      case 'PREDICTOR':
        return (
          <>
            <div className="trace-body"><span style={{ color: 'var(--muted)', display: 'inline-block', width: '130px' }}>Probability:</span><span className="td-mono" style={{ color: 'var(--gold)' }}>{m.probability}%</span></div>
            <div className="trace-body"><span style={{ color: 'var(--muted)', display: 'inline-block', width: '130px' }}>Confidence:</span><span style={{ color: m.confidence === 'HIGH' ? 'var(--sage)' : m.confidence === 'MEDIUM' ? 'var(--gold)' : 'var(--rust)' }}>{m.confidence}</span></div>
            <div className="trace-body"><span style={{ color: 'var(--muted)', display: 'inline-block', width: '130px' }}>Predicted Action:</span><span>{m.predictedAction}</span></div>
            {m.attemptPenaltyApplied > 0 && (
              <div className="trace-body"><span style={{ color: 'var(--muted)', display: 'inline-block', width: '130px' }}>Attempt Penalty:</span><span className="td-mono" style={{ color: 'var(--rust)' }}>−{m.attemptPenaltyApplied}%</span></div>
            )}
          </>
        );
      case 'AI_AGENT':
        return (
          <>
            <div className="trace-body"><span style={{ color: 'var(--muted)', display: 'inline-block', width: '130px' }}>Decision:</span><span className="trace-highlight">{m.action}</span></div>
            <div className="trace-body"><span style={{ color: 'var(--muted)', display: 'inline-block', width: '130px' }}>Probability:</span><span className="td-mono">{m.probability}%</span></div>
            {m.basis && <div className="trace-body" style={{ fontStyle: 'italic', color: 'var(--muted)', fontSize: '12px', marginTop: '4px' }}>{m.basis}</div>}
          </>
        );
      case 'RISK_GUARD': {
        const isVetoed = !m.approved;
        return (
          <>
            <div className="trace-body">
              <span style={{ color: 'var(--muted)', display: 'inline-block', width: '130px' }}>Decision:</span>
              <span style={{ color: isVetoed ? 'var(--rust)' : 'var(--sage)', fontWeight: 700 }}>
                {isVetoed ? '✕ VETOED' : '✓ APPROVED'}
              </span>
            </div>
            <div className="trace-body"><span style={{ color: 'var(--muted)', display: 'inline-block', width: '130px' }}>Reason:</span><span style={{ color: isVetoed ? 'var(--rust)' : 'var(--text)' }}>{m.reason}</span></div>
            <div className="trace-body"><span style={{ color: 'var(--muted)', display: 'inline-block', width: '130px' }}>Retry Count:</span><span className="td-mono">{m.retryCount} / {m.maxRetries}</span></div>
          </>
        );
      }
      case 'OUTCOME':
        return (
          <>
            <div className="trace-body">
              <span style={{ color: 'var(--muted)', display: 'inline-block', width: '130px' }}>Status:</span>
              <span className={`status-badge ${m.status === 'RECOVERED' ? 'success' : m.status === 'BLOCKED' ? 'blocked' : 'notified'}`} style={{ fontSize: '11px', padding: '2px 8px' }}>{m.status}</span>
            </div>
            <div className="trace-body"><span style={{ color: 'var(--muted)', display: 'inline-block', width: '130px' }}>Reason:</span><span>{m.reason}</span></div>
            <div className="trace-body"><span style={{ color: 'var(--muted)', display: 'inline-block', width: '130px' }}>Root Cause:</span><span>{m.rootCause}</span></div>
            <div className="trace-body"><span style={{ color: 'var(--muted)', display: 'inline-block', width: '130px' }}>AI Action:</span><span>{m.recommendedAction}</span></div>
            <div className="trace-body"><span style={{ color: 'var(--muted)', display: 'inline-block', width: '130px' }}>Risk Guard:</span><span style={{ color: m.riskDecision === 'VETOED' ? 'var(--rust)' : 'var(--sage)' }}>{m.riskDecision}</span></div>
            {m.riskDecision === 'VETOED' && <div className="trace-body"><span style={{ color: 'var(--muted)', display: 'inline-block', width: '130px' }}>Veto Reason:</span><span style={{ color: 'var(--rust)' }}>{m.riskReason}</span></div>}
            <div className="trace-body"><span style={{ color: 'var(--muted)', display: 'inline-block', width: '130px' }}>Probability:</span><span className="td-mono">{m.recoveryProbability}%</span></div>
          </>
        );
      case 'HUMAN_REVIEW':
        return (
          <>
            <div className="trace-body">{step.event}</div>
            <div className="trace-body" style={{ marginTop: '8px' }}>
              <span style={{ color: 'var(--muted)', display: 'inline-block', width: '130px' }}>AI Decision:</span>
              <span style={{ color: 'var(--rust)', textDecoration: 'line-through' }}>{m.previous}</span>
            </div>
            <div className="trace-body">
              <span style={{ color: 'var(--muted)', display: 'inline-block', width: '130px' }}>Override:</span>
              <span className="trace-highlight" style={{ color: 'var(--sage)' }}>{m.new}</span>
            </div>
            <div className="trace-body">
              <span style={{ color: 'var(--muted)', display: 'inline-block', width: '130px' }}>Reason:</span>
              <span>{m.reason}</span>
            </div>
          </>
        );
      default:
        return <div className="trace-body">{step.event}</div>;
    }
  };

  return (
    <>
      <tr
        ref={rowRef}
        className={`ledger-row ${expanded ? 'expanded' : ''}`}
        onClick={() => setExpanded(!expanded)}
      >
        <td className="ledger-td" style={{ padding: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '10px', color: 'var(--muted)', transform: expanded ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s', display: 'inline-block' }}>▶</span>
            <span className="td-mono" style={{ color: 'var(--text)' }}>{payment.paymentId}</span>
          </div>
        </td>
        <td className="ledger-td td-mono" style={{ padding: '16px', fontWeight: 600, color: 'var(--text)', fontSize: '15px' }}>₹{payment.amount.toLocaleString()}</td>
        <td className="ledger-td" style={{ padding: '16px', color: 'var(--muted)' }}>{payment.method}</td>
        <td className="ledger-td" style={{ padding: '16px', color: 'var(--text)' }}>{payment.failureReason}</td>
        <td className="ledger-td td-mono" style={{ padding: '16px' }}>
          <span style={{ color: isCeilingReached ? 'var(--rust)' : 'var(--muted)' }}>
            {payment.attempts} / {payment.maxAttempts}
          </span>
        </td>
        <td className="ledger-td td-mono" style={{ padding: '16px', color: 'var(--gold)' }}>{payment.recoveryProbability}%</td>
        <td className="ledger-td" style={{ padding: '16px', color: 'var(--text)' }}>{payment.recommendedAction}</td>
        <td className="ledger-td" style={{ padding: '16px', color: isRiskBlocked ? 'var(--rust)' : 'var(--sage)', fontWeight: 600 }}>
          {payment.riskDecision}
        </td>
        <td className="ledger-td" style={{ padding: '16px' }}>
          <span className={`status-badge ${getStatusClass(payment.status)}`}>{payment.status}</span>
        </td>
      </tr>

      {expanded && (
        <tr>
          <td colSpan={9} style={{ padding: 0 }}>
            <div className="audit-trace-container">

              {/* HEADER */}
              <div style={{ marginBottom: '32px' }}>
                <div className="ledger-header">TRANSACTION INVESTIGATION</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginTop: '16px' }}>
                  <div className="td-mono" style={{ fontSize: '16px', color: 'var(--muted)' }}>{payment.paymentId}</div>
                  <div className="amount-hero">₹{payment.amount.toLocaleString()}</div>
                  <span className={`status-badge ${getStatusClass(payment.status)}`} style={{ fontSize: '12px', padding: '6px 12px' }}>{payment.status}</span>
                </div>
              </div>

              {/* PAYMENT DETAILS GRID */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '16px', marginBottom: '48px', borderBottom: '1px dashed var(--border)', paddingBottom: '32px' }}>
                <div>
                  <div className="ledger-header">Method</div>
                  <div style={{ color: 'var(--text)' }}>{payment.method}</div>
                </div>
                <div>
                  <div className="ledger-header">Root Cause</div>
                  <div style={{ color: 'var(--text)' }}>{payment.failureReason}</div>
                </div>
                <div>
                  <div className="ledger-header">Probability</div>
                  <div className="td-mono" style={{ color: 'var(--gold)' }}>{payment.recoveryProbability}%</div>
                </div>
                <div>
                  <div className="ledger-header">Attempts</div>
                  <div className="td-mono" style={{ color: isCeilingReached ? 'var(--rust)' : 'var(--text)' }}>{payment.attempts} / {payment.maxAttempts}</div>
                </div>
                <div>
                  <div className="ledger-header">AI Action</div>
                  <div style={{ color: 'var(--text)' }}>{payment.recommendedAction}</div>
                </div>
                <div>
                  <div className="ledger-header">Risk Guard</div>
                  <div style={{ color: isRiskBlocked ? 'var(--rust)' : 'var(--sage)', fontWeight: 600 }}>{payment.riskDecision}</div>
                </div>
              </div>

              {/* AI DECISION TRACE */}
              <div className="ledger-header" style={{ marginBottom: '24px', fontSize: '12px' }}>AI DECISION TRACE</div>

              <div className="trace-timeline-container">
                {loadingDetails && auditTrace.length === 0 ? (
                  <div style={{ color: 'var(--muted)' }}>Loading audit trace...</div>
                ) : (
                  auditTrace.map((step, idx) => {
                    const isLast = idx === auditTrace.length - 1;
                    const isHumanReview = step.stage === 'HUMAN_REVIEW';
                    const m = step.metadata || {};
                    const isOutcomeRecovered = step.stage === 'OUTCOME' && m.status === 'RECOVERED';
                    const isOutcomeBad = step.stage === 'OUTCOME' && m.status !== 'RECOVERED';

                    return (
                      <div key={step._id || idx} className="trace-timeline-node">
                        <div className="trace-connector">
                          <div
                            className={`trace-dot ${isLast && !isCeilingReached ? '' : 'hollow'}`}
                            style={{
                              borderColor: isHumanReview ? 'var(--blue)' : isOutcomeBad ? 'var(--rust)' : isLast ? 'var(--gold)' : 'var(--text)',
                              backgroundColor: isHumanReview ? 'var(--blue)' : isOutcomeRecovered ? 'var(--sage)' : isOutcomeBad ? 'var(--rust)' : isLast ? 'var(--gold)' : 'var(--ink)'
                            }}
                          ></div>
                          {!isLast && <div className="trace-line"></div>}
                        </div>
                        <div className="trace-content">
                          <div className="trace-title" style={{ color: isHumanReview ? 'var(--blue)' : 'inherit' }}>
                            {!isHumanReview && <span style={{ color: 'var(--muted)' }}>{String(idx + 1).padStart(2, '0')}</span>}
                            <span>{step.stage.replace(/_/g, ' ')}</span>
                          </div>
                          <div className="trace-time">{new Date(step.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}</div>
                          <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            {renderStageDetail(step)}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}

                {isCeilingReached && (
                  <div className="trace-timeline-node" style={{ marginTop: '-16px' }}>
                    <div className="trace-connector">
                      <div className="trace-dot" style={{ backgroundColor: 'var(--rust)', borderColor: 'var(--rust)' }}></div>
                    </div>
                    <div className="trace-content">
                      <div className="trace-title" style={{ color: 'var(--rust)' }}>CEILING REACHED</div>
                      <div className="trace-body" style={{ color: 'var(--rust)' }}>NO FURTHER RETRY</div>
                    </div>
                  </div>
                )}
              </div>

              {/* POLICY GUARD & HUMAN REVIEW */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px', marginTop: '16px' }}>

                <div style={{ border: '1px solid var(--border)', padding: '16px', borderRadius: '2px', backgroundColor: 'var(--ink)' }}>
                  <div className="ledger-header" style={{ marginBottom: '16px' }}>POLICY GUARD</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px', borderBottom: '1px solid var(--border)', paddingBottom: '12px' }}>
                    <div>
                      <div style={{ fontSize: '10px', color: 'var(--muted)', letterSpacing: '0.1em' }}>MAX RETRIES</div>
                      <div className="td-mono" style={{ fontSize: '14px', color: 'var(--text)' }}>{payment.maxAttempts}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '10px', color: 'var(--muted)', letterSpacing: '0.1em' }}>WINDOW</div>
                      <div className="td-mono" style={{ fontSize: '14px', color: 'var(--text)' }}>24 HOURS</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '12px' }}>
                    <span style={{ color: 'var(--muted)' }}>CURRENT ATTEMPT</span>
                    <span className="td-mono" style={{ color: 'var(--gold)' }}>{payment.attempts}</span>
                  </div>
                  <div style={{ color: 'var(--sage)', fontSize: '11px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', marginTop: '16px' }}>
                    <div className="status-dot" style={{ width: '6px', height: '6px' }}></div> BOUNDED AUTOMATION ACTIVE
                  </div>
                </div>

                <div className="human-override-panel" style={{ marginTop: 0 }}>
                  <div className="ledger-header" style={{ marginBottom: '16px' }}>HUMAN REVIEW</div>
                  <div style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: '16px' }}>
                    Decision can be challenged or overridden.
                  </div>
                  {overrideState ? (
                    <div style={{ color: 'var(--sage)', fontFamily: 'var(--font-mono)', fontSize: '12px' }}>
                      DECISION OVERRIDDEN
                    </div>
                  ) : (
                    <div style={{ display: 'flex', gap: '12px' }}>
                      <button className="override-btn success" onClick={(e) => { e.stopPropagation(); handleOverride('RETRY'); }}>RETRY</button>
                      <button className="override-btn danger" onClick={(e) => { e.stopPropagation(); handleOverride('BLOCK'); }}>BLOCK</button>
                      <button className="override-btn" onClick={(e) => { e.stopPropagation(); handleOverride('NOTIFY'); }}>NOTIFY</button>
                    </div>
                  )}
                </div>

              </div>

            </div>
          </td>
        </tr>
      )}
    </>
  );
};
