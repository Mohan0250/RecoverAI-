import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import clsx from 'clsx';

interface MetricCardProps {
  title: string;
  value: string | number;
  prefix?: string;
  suffix?: string;
  trend?: number;
  trendLabel?: string;
  icon?: React.ReactNode;
  variant?: 'default' | 'accent' | 'success';
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  prefix = '',
  suffix = '',
  trend,
  trendLabel,
  icon,
  variant = 'default'
}) => {
  const valueRef = useRef<HTMLSpanElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Entrance animation
    gsap.fromTo(cardRef.current, 
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out' }
    );

    // Number counter animation if it's a number
    if (typeof value === 'number' && valueRef.current) {
      const obj = { val: 0 };
      gsap.to(obj, {
        val: value,
        duration: 1.5,
        ease: 'power2.out',
        onUpdate: () => {
          if (valueRef.current) {
            // Format with commas for large numbers
            valueRef.current.innerText = Math.floor(obj.val).toLocaleString();
          }
        }
      });
    }
  }, [value]);

  return (
    <div 
      ref={cardRef}
      className={clsx(
        "glass-panel p-6 rounded-2xl relative overflow-hidden group",
        variant === 'accent' && "border-purple-500/30 shadow-[0_0_30px_rgba(139,92,246,0.1)]",
        variant === 'success' && "border-green-500/30 shadow-[0_0_30px_rgba(34,197,94,0.1)]"
      )}
    >
      {/* Subtle hover gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

      <div className="relative z-10 flex justify-between items-start mb-4">
        <h3 className="text-gray-400 font-medium text-sm tracking-wide">{title}</h3>
        {icon && (
          <div className={clsx(
            "p-2 rounded-lg",
            variant === 'accent' ? "bg-purple-500/10 text-purple-400" :
            variant === 'success' ? "bg-green-500/10 text-green-400" :
            "bg-white/5 text-gray-400"
          )}>
            {icon}
          </div>
        )}
      </div>

      <div className="relative z-10">
        <div className="flex items-baseline gap-1">
          {prefix && <span className="text-xl text-gray-400 font-medium">{prefix}</span>}
          <span 
            ref={valueRef} 
            className={clsx(
              "text-3xl font-bold tracking-tight",
              variant === 'accent' ? "text-gradient" :
              variant === 'success' ? "text-gradient-success" :
              "text-white"
            )}
          >
            {typeof value === 'number' ? 0 : value}
          </span>
          {suffix && <span className="text-xl text-gray-400 font-medium">{suffix}</span>}
        </div>

        {trend !== undefined && (
          <div className="mt-4 flex items-center gap-2">
            <span className={clsx(
              "text-xs font-semibold px-2 py-1 rounded-full",
              trend >= 0 ? "bg-green-500/10 text-green-400" : "bg-red-500/10 text-red-400"
            )}>
              {trend >= 0 ? '+' : ''}{trend}%
            </span>
            {trendLabel && <span className="text-xs text-gray-500">{trendLabel}</span>}
          </div>
        )}
      </div>
    </div>
  );
};
