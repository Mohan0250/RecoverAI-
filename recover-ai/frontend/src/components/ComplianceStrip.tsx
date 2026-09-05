import React from 'react';

export const ComplianceStrip: React.FC = () => {
  return (
    <div className="w-full bg-[#1A1A14] border-t border-[#2D2D26] px-6 py-2 flex items-center justify-between text-[11px] font-mono text-muted flex-shrink-0">
      <div className="flex items-center gap-6">
        <div className="font-semibold text-white tracking-widest uppercase text-[10px]">Demo Policy Guard</div>
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-at-risk"></div>
          <span>12 retries blocked by risk rules</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-at-risk"></div>
          <span>8 payments stopped at retry ceiling</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-successful"></div>
          <span>0 retry storms detected</span>
        </div>
      </div>
      <div>
        Configured recovery limits active
      </div>
    </div>
  );
};
