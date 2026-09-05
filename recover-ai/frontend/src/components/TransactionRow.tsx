import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import type { PaymentEvent } from '../types/recovery';

export const TransactionRow: React.FC<{ payment: PaymentEvent, isLive?: boolean }> = ({ payment, isLive }) => {
  const [expanded, setExpanded] = useState(false);
  const [overrideState, setOverrideState] = useState<{action: string, old: string} | null>(null);
  const rowRef = useRef<HTMLTableRowElement>(null);

  useEffect(() => {
    // New row entrance
    if (rowRef.current && isLive && payment.reasoning_trace.length === 1) {
      gsap.fromTo(rowRef.current, { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.5, ease: 'power2.out' });
    }
  }, []);

  useEffect(() => {
    // Subtle flash on update
    if (rowRef.current && isLive && payment.reasoning_trace.length > 1) {
      const isRecovered = payment.status === 'recovered';
      const isBlocked = payment.status === 'blocked';
      
      let flashColor = 'var(--surface-raised)';
      if (isRecovered) flashColor = 'rgba(102, 128, 106, 0.2)'; // sage transparent
      if (isBlocked) flashColor = 'rgba(196, 114, 86, 0.2)'; // rust transparent
      
      gsap.fromTo(rowRef.current, 
        { backgroundColor: flashColor },
        { backgroundColor: 'var(--surface-raised)', duration: 1, ease: 'power2.out' }
      );
    }
  }, [payment.status, payment.reasoning_trace.length]);

  const getStatusClass = (status: string) => {
    switch (status.toLowerCase()) {
      case 'recovered': return 'success';
      case 'scheduled': return 'scheduled';
      case 'notified': return 'notified';
      case 'blocked': return 'blocked';
      case 'processing': return 'scheduled';
      case 'failed':
      case 'unrecovered': return 'blocked'; 
      default: return '';
    }
  };

  const isRiskBlocked = payment.reasoning_trace.some(t => t.agent.includes('RISK') && (t.output.includes('BLOCKED') || t.output.includes('VETOED')));
  const isCeilingReached = payment.attempts >= 3;

  const handleOverride = (decision: string) => {
    setOverrideState({ action: decision, old: payment.action });
  };

  return (
    <>
      <tr 
        ref={rowRef}
        className={`ledger-row ${expanded ? 'expanded' : ''}`}
        onClick={() => setExpanded(!expanded)}
        style={isLive ? { backgroundColor: 'var(--surface-raised)' } : {}}
      >
        <td className="ledger-td" style={{ padding: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '10px', color: 'var(--muted)', transform: expanded ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s' }}>▶</span>
            <span className="td-mono" style={{ color: 'var(--text)' }}>{payment.payment_id}</span>
            {isLive && payment.status === 'processing' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--gold)', fontSize: '10px', fontWeight: 600, letterSpacing: '0.05em' }}>
                <div className="status-dot" style={{ width: '6px', height: '6px', backgroundColor: 'var(--gold)', margin: 0 }}></div>
                LIVE
              </div>
            )}
          </div>
        </td>
        <td className="ledger-td td-mono" style={{ padding: '16px', fontWeight: 600, color: 'var(--text)', fontSize: '15px' }}>₹{payment.amount.toLocaleString()}</td>
        <td className="ledger-td" style={{ padding: '16px', color: 'var(--muted)' }}>{payment.payment_method}</td>
        <td className="ledger-td" style={{ padding: '16px', color: 'var(--text)' }}>{payment.root_cause}</td>
        <td className="ledger-td td-mono" style={{ padding: '16px' }}>
          <span style={{ color: isCeilingReached ? 'var(--rust)' : 'var(--muted)' }}>
            {payment.attempts} / 3
          </span>
        </td>
        <td className="ledger-td td-mono" style={{ padding: '16px', color: 'var(--gold)' }}>{payment.recovery_probability}%</td>
        <td className="ledger-td" style={{ padding: '16px', color: 'var(--text)' }}>{payment.action}</td>
        <td className="ledger-td" style={{ padding: '16px', color: isRiskBlocked ? 'var(--rust)' : 'var(--sage)', fontWeight: 600 }}>
          {isRiskBlocked ? 'VETOED' : 'APPROVED'}
        </td>
        <td className="ledger-td" style={{ padding: '16px' }}>
          <span className={`status-badge ${getStatusClass(payment.status)}`}>{payment.status}</span>
        </td>
      </tr>

      {expanded && (
        <tr>
          <td colSpan={9} style={{ padding: 0 }}>
            <div className="audit-trace-container">
              
              <div style={{ marginBottom: '32px' }}>
                <div className="ledger-header">TRANSACTION INVESTIGATION</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginTop: '16px' }}>
                  <div className="td-mono" style={{ fontSize: '16px', color: 'var(--muted)' }}>{payment.payment_id}</div>
                  <div className="amount-hero">₹{payment.amount.toLocaleString()}</div>
                  <span className={`status-badge ${getStatusClass(payment.status)}`} style={{ fontSize: '12px', padding: '6px 12px' }}>{payment.status}</span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '16px', marginBottom: '48px', borderBottom: '1px dashed var(--border)', paddingBottom: '32px' }}>
                 <div>
                   <div className="ledger-header">Method</div>
                   <div style={{ color: 'var(--text)' }}>{payment.payment_method}</div>
                 </div>
                 <div>
                   <div className="ledger-header">Root Cause</div>
                   <div style={{ color: 'var(--text)' }}>{payment.root_cause}</div>
                 </div>
                 <div>
                   <div className="ledger-header">Probability</div>
                   <div className="td-mono" style={{ color: 'var(--gold)' }}>{payment.recovery_probability}%</div>
                 </div>
                 <div>
                   <div className="ledger-header">Attempts</div>
                   <div className="td-mono" style={{ color: isCeilingReached ? 'var(--rust)' : 'var(--text)' }}>{payment.attempts} / 3</div>
                 </div>
                 <div>
                   <div className="ledger-header">AI Action</div>
                   <div style={{ color: 'var(--text)' }}>{payment.action}</div>
                 </div>
                 <div>
                   <div className="ledger-header">Risk Guard</div>
                   <div style={{ color: isRiskBlocked ? 'var(--rust)' : 'var(--sage)', fontWeight: 600 }}>{isRiskBlocked ? 'VETOED' : 'APPROVED'}</div>
                 </div>
              </div>

              <div className="ledger-header" style={{ marginBottom: '24px', fontSize: '12px' }}>AI DECISION TRACE</div>

              <div className="trace-timeline-container">
                {payment.reasoning_trace.map((step, idx) => {
                  const isLast = idx === payment.reasoning_trace.length - 1;
                  return (
                    <div key={idx} className="trace-timeline-node">
                      <div className="trace-connector">
                        <div className={`trace-dot ${isLast ? '' : 'hollow'}`} style={{ borderColor: isLast ? 'var(--gold)' : 'var(--text)', backgroundColor: isLast ? 'var(--gold)' : 'var(--ink)' }}></div>
                        {!isLast && <div className="trace-line"></div>}
                      </div>
                      <div className="trace-content">
                        <div className="trace-title">
                          <span style={{ color: 'var(--muted)' }}>{String(idx + 1).padStart(2, '0')}</span>
                          <span>{step.agent.toUpperCase()}</span>
                        </div>
                        <div className="trace-time">{new Date(step.timestamp).toLocaleTimeString([], { hour12: false })}</div>
                        
                        <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          <div className="trace-body">
                            <span style={{ color: 'var(--muted)', display: 'inline-block', width: '100px' }}>Output:</span>
                            <span className="trace-highlight">{step.output}</span>
                          </div>
                          <div className="trace-body">
                            <span style={{ color: 'var(--muted)', display: 'inline-block', width: '100px', verticalAlign: 'top' }}>Reasoning:</span>
                            <span style={{ display: 'inline-block', width: 'calc(100% - 110px)' }}>{step.reasoning}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}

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
                
                {overrideState && (
                   <div className="trace-timeline-node">
                     <div className="trace-connector">
                       <div className="trace-dot" style={{ backgroundColor: 'var(--blue)', borderColor: 'var(--blue)' }}></div>
                     </div>
                     <div className="trace-content">
                       <div className="trace-title" style={{ color: 'var(--blue)' }}>HUMAN REVIEW</div>
                       <div className="trace-body">Decision overridden.</div>
                       <div className="trace-body" style={{ marginTop: '8px' }}>
                         <span style={{ color: 'var(--muted)', display: 'inline-block', width: '100px' }}>Previous:</span>
                         <span style={{ color: 'var(--rust)', textDecoration: 'line-through' }}>{overrideState.old}</span>
                       </div>
                       <div className="trace-body">
                         <span style={{ color: 'var(--muted)', display: 'inline-block', width: '100px' }}>New:</span>
                         <span className="trace-highlight" style={{ color: 'var(--sage)' }}>{overrideState.action}</span>
                       </div>
                       <div className="trace-body" style={{ marginTop: '8px' }}>
                         <span style={{ color: 'var(--muted)', display: 'inline-block', width: '100px' }}>Reason:</span>
                         <span>Manual override — DEMO</span>
                       </div>
                     </div>
                   </div>
                )}
              </div>

              {/* RISK GUARD & HUMAN REVIEW ROW */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px', marginTop: '16px' }}>
                
                {/* POLICY GUARD */}
                <div style={{ border: '1px solid var(--border)', padding: '16px', borderRadius: '2px', backgroundColor: 'var(--ink)' }}>
                  <div className="ledger-header" style={{ marginBottom: '16px' }}>POLICY GUARD</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px', borderBottom: '1px solid var(--border)', paddingBottom: '12px' }}>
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
                    <span style={{ color: 'var(--muted)' }}>RISK VETOES</span>
                    <span className="td-mono" style={{ color: 'var(--rust)' }}>12</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '12px' }}>
                    <span style={{ color: 'var(--muted)' }}>RETRY CEILINGS</span>
                    <span className="td-mono" style={{ color: 'var(--gold)' }}>8</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px', fontSize: '12px' }}>
                    <span style={{ color: 'var(--muted)' }}>RETRY STORMS</span>
                    <span className="td-mono" style={{ color: 'var(--sage)' }}>0</span>
                  </div>
                  <div style={{ color: 'var(--sage)', fontSize: '11px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div className="status-dot" style={{ width: '6px', height: '6px' }}></div> BOUNDED AUTOMATION ACTIVE
                  </div>
                </div>

                {/* HUMAN REVIEW */}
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
                      <button className="override-btn success" onClick={(e) => { e.stopPropagation(); handleOverride('APPROVE'); }}>APPROVE</button>
                      <button className="override-btn danger" onClick={(e) => { e.stopPropagation(); handleOverride('BLOCK'); }}>BLOCK</button>
                      <button className="override-btn" onClick={(e) => { e.stopPropagation(); handleOverride('CHANGE ACTION'); }}>CHANGE ACTION</button>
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
