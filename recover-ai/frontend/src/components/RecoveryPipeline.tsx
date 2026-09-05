import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useRecoveryEventSimulator, type SimulatedEvent, type PipelineStage } from '../hooks/useRecoveryEventSimulator';

const stages: { id: PipelineStage; label: string }[] = [
  { id: 'WEBHOOK', label: 'Webhook' },
  { id: 'CLASSIFIER', label: 'Failure Classifier' },
  { id: 'PREDICTOR', label: 'Recovery Predictor' },
  { id: 'AGENT', label: 'AI Agent' },
  { id: 'DECISION', label: 'Decision' },
  { id: 'OUTCOME', label: 'Outcome' },
];

export const RecoveryPipeline: React.FC = () => {
  const { activeEvents } = useRecoveryEventSimulator(true);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Animate newly added events
    activeEvents.forEach(evt => {
      const el = document.getElementById(`evt-${evt.id}`);
      if (el && !el.dataset.animated) {
        el.dataset.animated = 'true';
        gsap.fromTo(el, 
          { opacity: 0, scale: 0.5, y: 10 },
          { opacity: 1, scale: 1, y: 0, duration: 0.4, ease: 'back.out(1.5)' }
        );
      }
    });
  }, [activeEvents]);

  return (
    <div className="surface p-8" ref={containerRef}>
      <h3 className="text-xs font-semibold uppercase tracking-widest text-muted mb-8">Live Processing Pipeline</h3>
      
      <div className="relative flex justify-between items-center w-full">
        {/* Background Line */}
        <div className="absolute top-1/2 left-0 w-full h-[1px] bg-[#2D2D26] -translate-y-1/2 z-0"></div>

        {stages.map((stage, i) => (
          <div key={stage.id} className="relative z-10 flex flex-col items-center gap-4 w-32">
            <div className="text-[10px] font-mono text-muted uppercase tracking-wider text-center h-8">
              {stage.label}
            </div>
            
            <div className="w-4 h-4 rounded-full bg-[#1A1A14] border border-[#3F3F35] relative flex justify-center items-center">
              {/* Event blips for this stage */}
              <div className="absolute top-6 flex flex-col gap-1 items-center">
                {activeEvents.filter(e => e.stage === stage.id).map(e => (
                  <div 
                    key={e.id} 
                    id={`evt-${e.id}`}
                    className="w-2 h-2 rounded-full bg-recovered shadow-[0_0_8px_rgba(201,162,39,0.5)]"
                  />
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
