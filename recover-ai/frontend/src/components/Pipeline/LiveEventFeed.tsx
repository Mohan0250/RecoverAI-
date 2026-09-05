import React from 'react';
import type { LogEntry } from '../../hooks/useRecoveryEventSimulator';

export const LiveEventFeed: React.FC<{ logs: LogEntry[] }> = ({ logs }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="event-feed">
        {logs.map(log => (
          <div key={log.id} className="feed-item">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <span className="feed-time">{new Date(log.time).toLocaleTimeString([], { hour12: false })}</span>
              <span className="feed-id">{log.paymentId}</span>
            </div>
            <div className="feed-desc">
              <span style={{ color: 'var(--text)' }}>
                {log.message}
              </span>
            </div>
          </div>
        ))}
        {logs.length === 0 && (
          <div className="feed-item">
            <div className="feed-desc" style={{ color: 'var(--muted)' }}>Waiting for system events...</div>
          </div>
        )}
      </div>
    </div>
  );
};
