import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { mockFailedPayments } from '../data/mockData';
import { RecoveryPulse, type PulseState } from '../components/RecoveryPulse';
import { ArrowLeft, Play, ShieldAlert, Cpu, Bot, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import clsx from 'clsx';

export const Simulation: React.FC = () => {
  const [searchParams] = useSearchParams();
  const paymentId = searchParams.get('id');
  const payment = paymentId ? mockFailedPayments.find(p => p.id === paymentId) : mockFailedPayments[0];

  const [pulseState, setPulseState] = useState<PulseState>('idle');
  const [step, setStep] = useState<number>(0);
  const [recoveryResult, setRecoveryResult] = useState<{ prob: number; action: string; reason: string } | null>(null);

  const startAnalysis = () => {
    setStep(1);
    setPulseState('analyzing');
    
    // Simulate analyzing phase
    setTimeout(() => {
      setStep(2);
      setPulseState('deciding');
      
      // Simulate decision phase
      setTimeout(() => {
        setPulseState('idle');
        setStep(3);
        setRecoveryResult({
          prob: 82,
          action: 'Retry after 5 minutes',
          reason: 'The failure (insufficient_funds) often resolves quickly when customers transfer funds from another account. High probability of success on first retry.'
        });
      }, 3000);
    }, 2500);
  };

  const executeRecovery = () => {
    setPulseState('analyzing');
    setTimeout(() => {
      setPulseState('recovered');
      setStep(4);
    }, 2000);
  };

  useEffect(() => {
    if (step > 0) {
      gsap.fromTo('.step-item-' + step,
        { opacity: 0, x: -20 },
        { opacity: 1, x: 0, duration: 0.5, ease: 'power2.out' }
      );
    }
  }, [step]);

  if (!payment) return <div className="p-8 text-center text-white">Payment not found</div>;

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in pb-12">
      <Link to="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-4">
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </Link>

      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Recovery Simulation</h1>
          <p className="text-gray-400">Analyze a failed payment and execute AI-driven recovery.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Transaction Details */}
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-2xl">
            <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-red-400" />
              Failed Transaction Details
            </h2>
            
            <div className="space-y-4">
              <div className="flex justify-between py-3 border-b border-white/5">
                <span className="text-gray-400">Amount</span>
                <span className="text-xl font-semibold">₹{payment.amount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-3 border-b border-white/5">
                <span className="text-gray-400">Transaction ID</span>
                <span className="font-mono text-sm">{payment.id}</span>
              </div>
              <div className="flex justify-between py-3 border-b border-white/5">
                <span className="text-gray-400">Failure Reason</span>
                <span className="text-red-400 text-sm max-w-[60%] text-right">{payment.failureReason}</span>
              </div>
              <div className="flex justify-between py-3 border-b border-white/5">
                <span className="text-gray-400">Payment Method</span>
                <span className="uppercase text-sm">{payment.paymentMethod} {payment.bank && `- ${payment.bank}`}</span>
              </div>
              <div className="flex justify-between py-3">
                <span className="text-gray-400">Time</span>
                <span className="text-sm">{new Date(payment.timestamp).toLocaleTimeString()}</span>
              </div>
            </div>

            {step === 0 && (
              <button 
                onClick={startAnalysis}
                className="w-full mt-8 bg-purple-600 hover:bg-purple-500 text-white py-3 rounded-xl font-medium transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(147,51,234,0.3)] hover:shadow-[0_0_30px_rgba(147,51,234,0.5)]"
              >
                <Bot className="w-5 h-5" />
                Analyze with RecoverAI
              </button>
            )}
          </div>

          {/* AI Decision Result (Shows after step 2) */}
          {step >= 3 && recoveryResult && (
            <div className="glass-panel p-6 rounded-2xl border-purple-500/30 opacity-0 step-item-3">
              <h3 className="text-lg font-semibold mb-4 text-purple-400">AI Recommendation</h3>
              
              <div className="flex items-center gap-4 mb-6">
                <div className="relative w-24 h-24 rounded-full border-4 border-white/10 flex items-center justify-center">
                  <svg className="absolute inset-0 w-full h-full -rotate-90">
                    <circle 
                      cx="44" cy="44" r="44" 
                      className="fill-none stroke-purple-500 stroke-[8]" 
                      strokeDasharray="276" 
                      strokeDashoffset={276 - (276 * recoveryResult.prob) / 100}
                    />
                  </svg>
                  <span className="text-2xl font-bold">{recoveryResult.prob}%</span>
                </div>
                <div>
                  <p className="text-sm text-gray-400">Recovery Probability</p>
                  <p className="text-lg font-semibold text-white mt-1">{recoveryResult.action}</p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/20 mb-6">
                <p className="text-sm text-gray-300 leading-relaxed">
                  <span className="font-semibold text-purple-400 block mb-1">Reasoning:</span>
                  {recoveryResult.reason}
                </p>
              </div>

              {step === 3 && (
                <button 
                  onClick={executeRecovery}
                  className="w-full bg-green-600 hover:bg-green-500 text-white py-3 rounded-xl font-medium transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(34,197,94,0.3)]"
                >
                  <Play className="w-5 h-5" />
                  Execute Recovery Action
                </button>
              )}
            </div>
          )}
        </div>

        {/* Right Column: AI Processing Visualization */}
        <div className="glass-panel rounded-2xl p-6 flex flex-col items-center justify-center min-h-[500px]">
          <h3 className="text-gray-400 font-medium mb-8 self-start w-full border-b border-white/10 pb-4">
            AI Engine Status
          </h3>
          
          <RecoveryPulse state={pulseState} />

          <div className="w-full max-w-sm mt-8 space-y-4">
            <StepIndicator active={step >= 1} current={step === 1} label="Extracting transaction features..." icon={<Cpu className="w-4 h-4" />} />
            <StepIndicator active={step >= 2} current={step === 2} label="Classifying failure & predicting probability..." icon={<Bot className="w-4 h-4" />} />
            <StepIndicator active={step >= 3} current={step === 3} label="Generating recovery strategy..." icon={<Zap className="w-4 h-4" />} />
            <StepIndicator active={step >= 4} current={step === 4} label="Recovery successful!" icon={<CheckCircle className="w-4 h-4" />} success />
          </div>
        </div>
      </div>
    </div>
  );
};

const StepIndicator = ({ active, current, label, icon, success }: { active: boolean, current: boolean, label: string, icon: React.ReactNode, success?: boolean }) => {
  return (
    <div className={clsx(
      "flex items-center gap-3 p-3 rounded-lg transition-all duration-300",
      active ? "bg-white/5 opacity-100" : "opacity-30",
      current && !success && "border border-purple-500/30 bg-purple-500/10 animate-pulse",
      success && active && "border border-green-500/30 bg-green-500/10 text-green-400"
    )}>
      <div className={clsx(
        "w-8 h-8 rounded-full flex items-center justify-center",
        success && active ? "bg-green-500/20" : active ? "bg-purple-500/20 text-purple-400" : "bg-white/10"
      )}>
        {icon}
      </div>
      <span className="text-sm font-medium flex-1">{label}</span>
      {current && !success && <div className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-ping"></div>}
    </div>
  );
};
