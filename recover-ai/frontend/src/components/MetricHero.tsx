import React from 'react';

interface MetricHeroProps {
  label: string;
  value: string;
  subValue?: string;
  highlight?: boolean;
}

export const MetricHero: React.FC<MetricHeroProps> = ({ label, value, subValue, highlight }) => {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-xs font-semibold uppercase tracking-widest text-muted">{label}</h3>
      <div className={`text-5xl font-serif tracking-tight ${highlight ? 'text-recovered' : 'text-white'}`}>
        {value}
      </div>
      {subValue && (
        <div className="text-sm font-inter text-muted mt-1">{subValue}</div>
      )}
    </div>
  );
};
