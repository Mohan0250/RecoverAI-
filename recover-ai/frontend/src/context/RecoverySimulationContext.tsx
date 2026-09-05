import React, { createContext, useContext, useState, useEffect } from 'react';
import type { PipelineEvent } from '../types/pipeline';
import type { GlobalMetrics } from '../engine/MetricsAggregator';
import { triggerBatchRecovery, fetchBatchStatus, resetDemo as resetDemoApi, fetchActivity } from '../api/recoveryApi';

export interface LogEntry {
  id: string;
  time: number;
  paymentId: string;
  message: string;
}

interface SimulationContextType {
  activeEvents: PipelineEvent[];
  eventLog: LogEntry[];
  globalMetrics: GlobalMetrics;
  isRunning: boolean;
  isPaused: boolean;
  batchState: {
    total: number;
    processed: number;
    failedPayments: any[];
  };
  backendError: string | null;
  startSimulation: () => void;
  pauseSimulation: () => void;
  resumeSimulation: () => void;
  resetSimulation: () => void;
}

const RecoverySimulationContext = createContext<SimulationContextType | null>(null);

export const RecoverySimulationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeEvents, setActiveEvents] = useState<PipelineEvent[]>([]);
  const [eventLog, setEventLog] = useState<LogEntry[]>([]);
  
  const [globalMetrics, setGlobalMetrics] = useState<GlobalMetrics>({
    totalPayments: 0,
    attempted: 0,
    recoveredCount: 0,
    notRecovered: 0,
    stoppedByLimit: 0,
    revenueAtRisk: 0,
    totalRecoveredAmount: 0,
    recoveryRate: 0
  });

  const [batchState, setBatchState] = useState({
    total: 20,
    processed: 0,
    failedPayments: [] as any[]
  });
  
  const [isRunning, setIsRunning] = useState(false);
  const [backendError, setBackendError] = useState<string | null>(null);

  // Sync metrics and activity from backend periodically
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    
    const pollBackend = async () => {
      try {
        const status = await fetchBatchStatus();
        
        setGlobalMetrics({
          totalPayments: status.total, // For the demo, we can just use total attempted or failed
          attempted: status.total,
          recoveredCount: status.recovered,
          notRecovered: status.unrecovered,
          stoppedByLimit: status.blocked,
          revenueAtRisk: status.amountAtRisk,
          totalRecoveredAmount: status.amountRecovered,
          recoveryRate: status.recoveryRate
        });

        setBatchState({
          total: status.total > 0 ? status.total : 20,
          processed: status.processed,
          failedPayments: status.failedPayments
        });

        setIsRunning(status.isProcessing);

        if (status.currentPayment) {
          const cp = status.currentPayment;
          setActiveEvents([{
            id: cp.id,
            amount: cp.amount,
            rootCause: cp.rootCause,
            recoveryProbability: cp.recoveryProbability || 0,
            recommendedAction: cp.recommendedAction || '',
            branch: cp.recommendedAction === 'RETRY' ? 'RETRY' : cp.recommendedAction === 'ALTERNATIVE_METHOD' ? 'ALTERNATIVE' : 'NOTIFY',
            outcomeStatus: cp.outcomeStatus || 'PROCESSING',
            currentStage: cp.currentStage,
            startTime: Date.now(),
            stageProgress: 1,
            isBlockedByRisk: cp.isBlockedByRisk || false
          }]);
        } else if (!status.isProcessing && status.processed > 0) {
          setActiveEvents([]);
        }

        const activityRes = await fetchActivity(15);
        setEventLog(activityRes.map((a: any) => ({
          id: a._id,
          time: new Date(a.timestamp).getTime(),
          paymentId: a.paymentId,
          message: `${a.stage}: ${a.event}`
        })));
        setBackendError(null);
      } catch (error) {
        console.error('Failed to poll backend', error);
        setBackendError('DATABASE CONNECTION FAILED');
      }
    };

    pollBackend();
    interval = setInterval(pollBackend, 500); // 500ms for live batch feel

    return () => clearInterval(interval);
  }, []);

  const startSimulation = async () => {
    try {
      setBackendError(null);
      await triggerBatchRecovery(20);
      setIsRunning(true);
    } catch (e) {
      console.error(e);
      setBackendError('BATCH START FAILED');
    }
  };

  const pauseSimulation = () => {};
  const resumeSimulation = () => {};
  
  const resetSimulation = async () => {
    try {
      await resetDemoApi();
      setActiveEvents([]);
      setIsRunning(false);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <RecoverySimulationContext.Provider value={{
      activeEvents,
      eventLog,
      globalMetrics,
      isRunning,
      isPaused: false,
      batchState,
      backendError,
      startSimulation,
      pauseSimulation,
      resumeSimulation,
      resetSimulation
    }}>
      {children}
    </RecoverySimulationContext.Provider>
  );
};

export const useSimulation = () => {
  const context = useContext(RecoverySimulationContext);
  if (!context) {
    throw new Error('useSimulation must be used within RecoverySimulationProvider');
  }
  return context;
};
