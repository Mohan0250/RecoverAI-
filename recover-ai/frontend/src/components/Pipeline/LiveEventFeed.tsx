import React, { useEffect, useRef } from 'react';
import type { LogEntry } from '../../hooks/useRecoveryEventSimulator';

interface LiveEventFeedProps {
  logs: LogEntry[];
}

export const LiveEventFeed: React.FC<LiveEventFeedProps> = ({ logs }) => {
  const feedRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom as new logs arrive
  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div 
      ref={feedRef}
      className="terminal-panel" 
      style={{ maxHeight: '300px', overflowY: 'auto' }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {logs.map(log => (
          <div key={log.id} style={{ display: 'grid', gridTemplateColumns: '80px 120px 1fr', gap: '16px', fontSize: '13px', lineHeight: '1.4' }}>
            <div style={{ color: 'var(--muted)' }}>
              {new Date(log.time).toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </div>
            <div style={{ color: 'var(--sage)' }}>
              {log.paymentId}
            </div>
            <div style={{ color: 'var(--text)' }}>
              {log.message}
            </div>
          </div>
        ))}
        {logs.length === 0 && (
          <div style={{ padding: '8px', color: 'var(--muted)', fontSize: '13px' }}>
            Waiting for system events...
          </div>
        )}
      </div>
    </div>
  );
};
