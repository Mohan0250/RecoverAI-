import React, { useState, useEffect } from 'react';
import { dashboardMetrics, mockFailedPayments, type PaymentEvent } from '../data/mockData';
import { RecoveryChart } from '../components/RecoveryChart';
import { RecoveryWorkspace } from '../components/RecoveryWorkspace';
import { ShieldCheck, Cpu, ArrowRight } from 'lucide-react';
import gsap from 'gsap';

export const Dashboard: React.FC = () => {
  const [selectedPayment, setSelectedPayment] = useState<PaymentEvent | null>(null);
  const [agentLogs, setAgentLogs] = useState<string[]>([
    "System initialized.",
    "Monitoring payment streams...",
  ]);

  useEffect(() => {
    // Simulate AI Agent logs
    const interval = setInterval(() => {
      const logs = [
        "Analyzing pattern #8942...",
        "Detected temporary bank timeout.",
        "Updating recovery model weights.",
        "Monitoring payment streams...",
      ];
      setAgentLogs(prev => {
        const next = [...prev, logs[Math.floor(Math.random() * logs.length)]];
        if (next.length > 5) return next.slice(1);
        return next;
      });
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleRecovered = (id: string) => {
    // In a real app, update global state here
    setAgentLogs(prev => [...prev.slice(-4), `Successfully recovered payment ${id}`]);
  };

  return (
    <div className="space-y-12 animate-fade-in pb-10">
      
      {/* Top Header */}
      <header>
        <p className="text-xs text-gray-500 uppercase tracking-widest font-semibold mb-2">REVENUE RECOVERY</p>
        <div className="flex justify-between items-start">
          <div className="max-w-xl">
            <h1 className="text-4xl font-semibold tracking-tight mb-3">Recover more revenue. <span className="text-gray-500">Automatically.</span></h1>
            <p className="text-gray-400 text-sm leading-relaxed">
              RecoverAI identifies failed payments, predicts recovery potential, and recommends the next best action.
            </p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/5">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]"></div>
            <span className="text-xs font-medium text-gray-300">ACTIVE</span>
          </div>
        </div>
      </header>

      {/* Primary Metrics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Dominant Metric */}
        <div className="lg:col-span-1 surface-panel p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-medium text-gray-400 mb-4">Revenue Recovered</h3>
            <div className="text-4xl font-light tracking-tight mb-2">₹{dashboardMetrics.revenueRecovered.toLocaleString()}</div>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-green-400 font-medium">+18.4%</span>
              <span className="text-gray-500">this month</span>
            </div>
          </div>
          <div className="mt-8 text-right">
            <ShieldCheck className="w-6 h-6 text-green-500/20 inline-block" />
          </div>
        </div>

        {/* Secondary Metrics */}
        <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="surface-panel p-6">
            <h3 className="text-sm font-medium text-gray-400 mb-3">Revenue at risk</h3>
            <div className="text-2xl font-light">₹{dashboardMetrics.revenueAtRisk.toLocaleString()}</div>
          </div>
          <div className="surface-panel p-6">
            <h3 className="text-sm font-medium text-gray-400 mb-3">Potential recovery</h3>
            <div className="text-2xl font-light text-blue-400">₹{dashboardMetrics.potentialRecoverable.toLocaleString()}</div>
          </div>
          <div className="surface-panel p-6">
            <h3 className="text-sm font-medium text-gray-400 mb-3">Recovery rate</h3>
            <div className="text-2xl font-light">{dashboardMetrics.recoveryRate}%</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Chart */}
        <div className="lg:col-span-2">
          <div className="flex justify-between items-end mb-6">
            <h2 className="text-lg font-medium">Recovery performance</h2>
            <div className="flex items-center gap-4 text-xs font-medium text-gray-400">
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-green-500"></div> Recovered
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-red-500"></div> Failed
              </div>
            </div>
          </div>
          <div className="surface-panel p-6">
            <RecoveryChart />
          </div>
        </div>

        {/* AI Agent Panel */}
        <div className="flex flex-col">
          <h2 className="text-lg font-medium mb-6">RecoverAI Agent</h2>
          <div className="surface-panel p-6 flex-1 flex flex-col relative overflow-hidden">
            {/* Subtle background glow */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-[50px] -translate-y-1/2 translate-x-1/2"></div>
            
            <div className="flex items-center gap-3 mb-6 relative z-10">
              <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <Cpu className="w-4 h-4 text-blue-400" />
              </div>
              <div>
                <div className="text-sm font-medium">System Status</div>
                <div className="text-xs text-blue-400">● Monitoring</div>
              </div>
            </div>

            <div className="flex-1 space-y-3 font-mono text-xs text-gray-400 relative z-10">
              {agentLogs.map((log, i) => (
                <div key={i} className="animate-fade-in opacity-80">
                  <span className="text-gray-600 mr-2">{'>'}</span>{log}
                </div>
              ))}
            </div>

            <button className="mt-6 w-full py-2.5 rounded bg-white/5 hover:bg-white/10 text-sm font-medium transition-colors flex items-center justify-center gap-2 relative z-10">
              View Agent Logs <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Recovery Opportunities */}
      <div>
        <h2 className="text-lg font-medium mb-6">Recovery Opportunities</h2>
        <div className="surface-panel overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 text-xs text-gray-500 uppercase tracking-wider">
                <th className="p-4 font-medium">Amount</th>
                <th className="p-4 font-medium">Failure Reason</th>
                <th className="p-4 font-medium">Recovery Prob.</th>
                <th className="p-4 font-medium">Recommended Action</th>
                <th className="p-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {mockFailedPayments.map((payment, i) => (
                <tr key={payment.id} className="border-b border-white/5 hover:bg-white/5 transition-colors group">
                  <td className="p-4 font-medium text-white">₹{payment.amount.toLocaleString()}</td>
                  <td className="p-4 text-gray-400">{payment.failureCategory.replace('_', ' ')}</td>
                  <td className="p-4">
                    <span className="text-green-400 font-medium">{payment.recoveryProbability || 85}%</span>
                  </td>
                  <td className="p-4 text-blue-400">{payment.recommendedAction || 'Retry in 5 min'}</td>
                  <td className="p-4 text-right">
                    <button 
                      onClick={() => setSelectedPayment(payment)}
                      className="px-4 py-1.5 rounded bg-white text-black font-medium text-xs hover:bg-gray-200 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                    >
                      Review
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Workspace Modal */}
      {selectedPayment && (
        <RecoveryWorkspace 
          payment={selectedPayment} 
          onClose={() => setSelectedPayment(null)} 
          onRecovered={handleRecovered}
        />
      )}
    </div>
  );
};
