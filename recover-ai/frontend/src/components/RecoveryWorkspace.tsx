import React, { useEffect, useState } from 'react';
import gsap from 'gsap';
import { X, Play, ShieldAlert, Cpu } from 'lucide-react';
import type { PaymentEvent } from '../data/mockData';

interface WorkspaceProps {
  payment: PaymentEvent | null;
  onClose: () => void;
  onRecovered: (id: string) => void;
}

export const RecoveryWorkspace: React.FC<WorkspaceProps> = ({ payment, onClose, onRecovered }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (payment) {
      // Entrance animation
      gsap.fromTo(".workspace-drawer", 
        { x: '100%' }, 
        { x: 0, duration: 0.5, ease: 'power3.out' }
      );
      gsap.fromTo(".workspace-backdrop",
        { opacity: 0 },
        { opacity: 1, duration: 0.3 }
      );
    }
  }, [payment]);

  const handleClose = () => {
    gsap.to(".workspace-drawer", { x: '100%', duration: 0.4, ease: 'power3.in' });
    gsap.to(".workspace-backdrop", { opacity: 0, duration: 0.4, onComplete: onClose });
  };

  const handleExecute = () => {
    setIsProcessing(true);
    const tl = gsap.timeline();
    
    // Animate execution
    tl.to(".action-btn", { width: 48, color: 'transparent', duration: 0.3 })
      .to(".processing-spinner", { opacity: 1, duration: 0.2 }, "-=0.2")
      .to(".status-badge", { backgroundColor: 'rgba(59,130,246,0.1)', color: '#3b82f6', duration: 0.3 })
      .to(".status-text", { text: 'PROCESSING', duration: 0.1 }, "-=0.3")
      // wait for "API"
      .to({}, { duration: 1.5 })
      .add(() => {
        setIsSuccess(true);
      })
      .to(".processing-spinner", { opacity: 0, duration: 0.2 })
      .to(".status-badge", { backgroundColor: 'rgba(16,185,129,0.1)', color: '#10b981', duration: 0.3 })
      .to(".status-text", { text: 'RECOVERED', duration: 0.1 }, "-=0.3")
      .to(".workspace-content", { borderColor: 'rgba(16,185,129,0.3)', duration: 0.4 })
      .to(".amount-text", { scale: 1.1, color: '#10b981', duration: 0.4, yoyo: true, repeat: 1 })
      .add(() => {
        if (payment) onRecovered(payment.id);
        setTimeout(handleClose, 2000);
      });
  };

  if (!payment) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
      <div className="workspace-backdrop absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={handleClose}></div>
      
      <div className="workspace-drawer relative w-full max-w-3xl bg-[#0a0a0c] border-l border-white/5 h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-8 py-6 border-b border-white/5 flex justify-between items-center bg-[#0d0d0f]">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-widest font-semibold mb-1">Recovery Workspace</p>
            <h2 className="text-xl font-medium">{payment.id}</h2>
          </div>
          <button onClick={handleClose} className="p-2 hover:bg-white/5 rounded-full transition-colors">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 flex gap-8">
          
          {/* LEFT: Payment Details */}
          <div className="flex-1 space-y-6">
            <div className="workspace-content surface-panel p-6">
              <p className="text-sm text-gray-500 mb-2 uppercase tracking-wider font-semibold">Payment</p>
              <div className="amount-text text-4xl font-light mb-6">₹{payment.amount.toLocaleString()}</div>
              
              <div className="space-y-4 text-sm">
                <div className="flex justify-between border-b border-white/5 pb-3">
                  <span className="text-gray-500">Method</span>
                  <span className="font-medium uppercase">{payment.paymentMethod} {payment.bank ? `(${payment.bank})` : ''}</span>
                </div>
                <div className="flex justify-between border-b border-white/5 pb-3">
                  <span className="text-gray-500">Failure Reason</span>
                  <span className="font-medium text-red-400">{payment.failureReason}</span>
                </div>
                <div className="flex justify-between pb-1">
                  <span className="text-gray-500">Attempts</span>
                  <span className="font-medium">{payment.attempts}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 rounded-lg bg-white/5">
              <div className="status-badge px-3 py-1 rounded text-xs font-semibold bg-red-500/10 text-red-400">
                <span className="status-text">{isSuccess ? 'RECOVERED' : 'FAILED'}</span>
              </div>
              <span className="text-sm text-gray-400">
                {new Date(payment.timestamp).toLocaleString()}
              </span>
            </div>
          </div>

          {/* RIGHT: AI Analysis */}
          <div className="flex-1 space-y-6">
            <div className="surface-panel p-6 border-blue-500/20 bg-gradient-to-b from-[#141416] to-[#0a0a0c]">
              <div className="flex items-center gap-2 mb-6">
                <Cpu className="w-5 h-5 text-blue-400" />
                <h3 className="text-lg font-medium">AI Analysis</h3>
              </div>

              <div className="space-y-6">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-2">Failure Type</p>
                  <p className="text-sm">{payment.failureCategory.replace('_', ' ').toUpperCase()}</p>
                </div>

                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-2">Recovery Probability</p>
                  <div className="flex items-end gap-2">
                    <span className="text-3xl font-light text-green-400">{payment.recoveryProbability || 85}%</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/5">
                  <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-2">Recommended Action</p>
                  <p className="text-sm font-medium text-blue-400 mb-2">{payment.recommendedAction || "Retry immediately"}</p>
                  <p className="text-sm text-gray-400 leading-relaxed">
                    {payment.explanation || "Historical data suggests high probability of success for this failure type when retried."}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-8 py-6 border-t border-white/5 bg-[#0d0d0f] flex justify-end gap-4">
          <button onClick={handleClose} className="px-6 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:text-white transition-colors">
            Cancel
          </button>
          <button 
            onClick={handleExecute}
            disabled={isProcessing || isSuccess}
            className="action-btn relative flex items-center justify-center h-10 px-6 rounded-lg bg-white text-black text-sm font-medium hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            <span className={isProcessing ? "opacity-0" : "opacity-100"}>
              {isSuccess ? 'Recovered' : 'Execute Recovery'}
            </span>
            {isProcessing && !isSuccess && (
              <div className="processing-spinner absolute w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin"></div>
            )}
            {isSuccess && (
              <Play className="absolute w-5 h-5 text-green-600" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
