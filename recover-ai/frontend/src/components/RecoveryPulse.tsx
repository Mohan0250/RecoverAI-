import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Brain, CheckCircle2, Search, Zap } from 'lucide-react';
import clsx from 'clsx';

export type PulseState = 'idle' | 'analyzing' | 'deciding' | 'recovered' | 'failed';

interface RecoveryPulseProps {
  state: PulseState;
}

export const RecoveryPulse: React.FC<RecoveryPulseProps> = ({ state }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const ring1Ref = useRef<HTMLDivElement>(null);
  const ring2Ref = useRef<HTMLDivElement>(null);
  const ring3Ref = useRef<HTMLDivElement>(null);
  const iconRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tl = gsap.timeline();

    // Reset animations
    gsap.killTweensOf([ring1Ref.current, ring2Ref.current, ring3Ref.current, iconRef.current]);

    if (state === 'idle') {
      gsap.to([ring1Ref.current, ring2Ref.current, ring3Ref.current], {
        scale: 1, opacity: 0.2, duration: 1
      });
      gsap.to(iconRef.current, { scale: 1, opacity: 0.5, duration: 0.5 });
    } 
    else if (state === 'analyzing') {
      // Pulsing effect
      tl.to(ring1Ref.current, { scale: 1.2, opacity: 0.6, duration: 0.8, repeat: -1, yoyo: true, ease: "power1.inOut" }, 0)
        .to(ring2Ref.current, { scale: 1.5, opacity: 0.4, duration: 1.2, repeat: -1, yoyo: true, ease: "power1.inOut" }, 0)
        .to(ring3Ref.current, { scale: 1.8, opacity: 0.2, duration: 1.6, repeat: -1, yoyo: true, ease: "power1.inOut" }, 0)
        .to(iconRef.current, { scale: 1.1, opacity: 1, duration: 0.5, repeat: -1, yoyo: true }, 0);
    }
    else if (state === 'deciding') {
      // Faster, sharper pulse
      tl.to(ring1Ref.current, { scale: 1.3, opacity: 0.8, duration: 0.4, repeat: -1, yoyo: true, ease: "power2.inOut", borderColor: '#8b5cf6' }, 0)
        .to(ring2Ref.current, { scale: 1.6, opacity: 0.5, duration: 0.6, repeat: -1, yoyo: true, ease: "power2.inOut", borderColor: '#c084fc' }, 0)
        .to(ring3Ref.current, { scale: 2.0, opacity: 0.3, duration: 0.8, repeat: -1, yoyo: true, ease: "power2.inOut", borderColor: '#e879f9' }, 0)
        .to(iconRef.current, { rotation: 360, duration: 4, repeat: -1, ease: "linear" }, 0);
    }
    else if (state === 'recovered') {
      // Success expansion
      tl.to([ring1Ref.current, ring2Ref.current, ring3Ref.current], {
        scale: 2.5, opacity: 0, duration: 1, ease: "power3.out", stagger: 0.1, borderColor: '#22c55e'
      })
      .to(iconRef.current, { scale: 1.2, opacity: 1, duration: 0.5, color: '#22c55e' }, 0);
    }
  }, [state]);

  const getIcon = () => {
    switch (state) {
      case 'idle': return <Brain className="w-8 h-8" />;
      case 'analyzing': return <Search className="w-8 h-8 text-blue-400" />;
      case 'deciding': return <Zap className="w-8 h-8 text-purple-400" />;
      case 'recovered': return <CheckCircle2 className="w-8 h-8 text-green-400" />;
      case 'failed': return <Brain className="w-8 h-8 text-red-400" />;
      default: return <Brain className="w-8 h-8" />;
    }
  };

  return (
    <div ref={containerRef} className="relative flex items-center justify-center w-64 h-64 mx-auto my-8">
      {/* Rings */}
      <div ref={ring3Ref} className="absolute inset-0 m-auto w-16 h-16 rounded-full border-2 border-blue-500/30"></div>
      <div ref={ring2Ref} className="absolute inset-0 m-auto w-16 h-16 rounded-full border-2 border-purple-500/50"></div>
      <div ref={ring1Ref} className="absolute inset-0 m-auto w-16 h-16 rounded-full border-2 border-purple-400/80 bg-purple-500/10 backdrop-blur-sm"></div>
      
      {/* Center Icon */}
      <div ref={iconRef} className="relative z-10 flex items-center justify-center w-16 h-16 rounded-full bg-[#07070a] border border-white/10 shadow-[0_0_20px_rgba(139,92,246,0.3)]">
        {getIcon()}
      </div>
    </div>
  );
};
