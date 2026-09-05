import React from 'react';

export const StoppingRule: React.FC = () => {
  return (
    <div className="border border-at-risk/30 bg-[#241A14] p-6 font-inter h-full">
      <h3 className="text-xs font-semibold uppercase tracking-widest text-at-risk mb-6 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-at-risk"></span>
        Recovery Policy
      </h3>
      
      <div className="flex gap-12 mb-6">
        <div>
          <div className="text-xs text-muted uppercase font-semibold mb-1">Maximum retries</div>
          <div className="font-mono text-lg text-white">3</div>
        </div>
        <div>
          <div className="text-xs text-muted uppercase font-semibold mb-1">Time window</div>
          <div className="font-mono text-lg text-white">24 hours</div>
        </div>
      </div>
      
      <div className="border-t border-at-risk/20 pt-4">
        <div className="text-xs text-muted uppercase font-semibold mb-2">Current batch</div>
        <p className="text-sm text-at-risk/90 font-medium leading-relaxed">
          8 payments reached retry ceiling.<br/>
          No further retries will be attempted.
        </p>
      </div>
    </div>
  );
};
