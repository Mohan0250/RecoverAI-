import React from 'react';
import type { BatchMetrics } from '../types/recovery';

export const BatchSummary: React.FC<{ metrics: BatchMetrics }> = ({ metrics }) => {
  return (
    <div className="surface flex flex-col font-inter">
      <div className="p-6 border-b border-subtle bg-surface-hover">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-muted">Batch</h3>
        <p className="text-sm">Failed payments — Last 24 hours</p>
      </div>
      <div className="flex w-full divide-x divide-[#2D2D26]">
        {/* Left Side */}
        <div className="flex-1 p-6 grid grid-cols-2 gap-y-6">
          <div>
            <div className="text-xs text-muted uppercase font-semibold mb-1">Total payments</div>
            <div className="text-2xl font-serif">{metrics.totalPayments}</div>
          </div>
          <div>
            <div className="text-xs text-muted uppercase font-semibold mb-1">Attempted</div>
            <div className="text-2xl font-serif">{metrics.attempted}</div>
          </div>
          <div>
            <div className="text-xs text-muted uppercase font-semibold mb-1">Recovered</div>
            <div className="text-2xl font-serif text-successful">{metrics.recovered}</div>
          </div>
          <div>
            <div className="text-xs text-muted uppercase font-semibold mb-1">Not recovered</div>
            <div className="text-2xl font-serif text-at-risk">{metrics.notRecovered}</div>
          </div>
          <div>
            <div className="text-xs text-muted uppercase font-semibold mb-1">Revenue recovered</div>
            <div className="text-2xl font-serif text-recovered">₹{metrics.revenueRecovered.toLocaleString()}</div>
          </div>
          <div>
            <div className="text-xs text-muted uppercase font-semibold mb-1">Recovery rate</div>
            <div className="text-2xl font-serif">{metrics.recoveryRate}%</div>
          </div>
        </div>

        {/* Right Side */}
        <div className="w-[300px] p-6 flex flex-col gap-4 bg-[#181814]">
          <h4 className="text-xs font-semibold uppercase tracking-widest text-muted border-b border-subtle pb-2">Recovery Outcomes</h4>
          <div className="flex justify-between items-center text-sm">
            <span className="text-muted">Recovered</span>
            <span className="font-mono">{metrics.recovered}</span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-muted">Not recovered</span>
            <span className="font-mono">{metrics.notRecovered}</span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-muted">Blocked by risk guard</span>
            <span className="font-mono">{metrics.blockedByRisk}</span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-muted">Stopped by retry limit</span>
            <span className="font-mono">{metrics.stoppedByLimit}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
