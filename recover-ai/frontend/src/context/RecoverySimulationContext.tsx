import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { PipelineEvent, PipelineStage } from '../types/pipeline';
import { liveDemoSequence } from '../data/liveDemoSequence';

const STAGE_DURATION_MS = 1500; // time spent at each node

export interface LogEntry {
  id: string;
  time: number;
  paymentId: string;
  message: string;
}

interface SimulationContextType {
  activeEvents: PipelineEvent[];
  eventLog: LogEntry[];
  totalRecovered: number;
  isRunning: boolean;
  isPaused: boolean;
  startSimulation: () => void;
  pauseSimulation: () => void;
  resumeSimulation: () => void;
  resetSimulation: () => void;
}

const RecoverySimulationContext = createContext<SimulationContextType | null>(null);

export const RecoverySimulationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeEvents, setActiveEvents] = useState<PipelineEvent[]>([]);
  const [eventLog, setEventLog] = useState<LogEntry[]>([]);
  const [totalRecovered, setTotalRecovered] = useState(495000);
  
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [sequenceIndex, setSequenceIndex] = useState(0);

  const addLog = useCallback((paymentId: string, message: string) => {
    setEventLog(prev => [
      { id: Math.random().toString(36).slice(2), time: Date.now(), paymentId, message },
      ...prev
    ].slice(0, 50));
  }, []);

  // Update pipeline stages based on age
  useEffect(() => {
    if (!isRunning || isPaused) return;

    const interval = setInterval(() => {
      setActiveEvents(prev => {
        return prev.map(event => {
          const age = Date.now() - event.startTime;
          let stage: PipelineStage = event.currentStage;
          
          if (age > STAGE_DURATION_MS * 7) stage = 'DASHBOARD';
          else if (age > STAGE_DURATION_MS * 6) stage = 'OUTCOME';
          else if (age > STAGE_DURATION_MS * 5) stage = 'BRANCH';
          else if (age > STAGE_DURATION_MS * 4) stage = 'RISK_GUARD';
          else if (age > STAGE_DURATION_MS * 3) stage = 'AGENT';
          else if (age > STAGE_DURATION_MS * 2) stage = 'PREDICTOR';
          else if (age > STAGE_DURATION_MS * 1) stage = 'CLASSIFIER';

          if (stage !== event.currentStage) {
             let msg = '';
             if (stage === 'CLASSIFIER') msg = `classified as ${event.rootCause.toLowerCase()}`;
             if (stage === 'PREDICTOR') msg = `${event.recoveryProbability}% recovery probability`;
             if (stage === 'AGENT') msg = `agent analyzing...`;
             if (stage === 'RISK_GUARD') msg = `risk guard ${event.isBlockedByRisk ? 'BLOCKED' : 'APPROVED'}`;
             if (stage === 'BRANCH') msg = `decision: ${event.branch}`;
             if (stage === 'OUTCOME') msg = `outcome: ${event.outcomeStatus.replace('_', ' ')}`;
             if (stage === 'DASHBOARD' && event.outcomeStatus === 'RECOVERED') {
                 msg = `₹${event.amount.toLocaleString()} recovered`;
                 setTotalRecovered(prevTotal => prevTotal + event.amount);
             }
             if (msg) addLog(event.id, msg);
          }

          return { ...event, currentStage: stage };
        }).filter(event => (Date.now() - event.startTime) < (STAGE_DURATION_MS * 9)); 
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isRunning, isPaused, addLog]);

  // Inject new events from the deterministic sequence
  useEffect(() => {
    if (!isRunning || isPaused) return;
    
    // Inject first immediately if empty
    if (activeEvents.length === 0 && sequenceIndex === 0) {
      injectNextEvent();
    }

    const interval = setInterval(() => {
      setActiveEvents(current => {
        if (current.length >= 3) return current; // throttling
        injectNextEvent();
        return current;
      });
    }, 6000); // New event every 6 seconds

    return () => clearInterval(interval);
  }, [isRunning, isPaused, sequenceIndex]);

  const injectNextEvent = () => {
    if (sequenceIndex >= liveDemoSequence.length) return; // Sequence complete
    
    const def = liveDemoSequence[sequenceIndex];
    setSequenceIndex(prev => prev + 1);

    const newEvent: PipelineEvent = {
      id: def.id,
      amount: def.amount,
      rootCause: def.rootCause,
      recoveryProbability: def.recoveryProbability,
      recommendedAction: def.recommendedAction,
      branch: def.branch,
      outcomeStatus: def.outcomeStatus,
      currentStage: 'WEBHOOK',
      startTime: Date.now(),
      stageProgress: 0,
      isBlockedByRisk: def.isBlockedByRisk
    };
    
    // Slight hack: we need to update activeEvents in the setState closure or via direct state if safe.
    setActiveEvents(prev => [...prev, newEvent]);
    addLog(def.id, 'Webhook received');
  };

  const startSimulation = () => {
    setIsRunning(true);
    setIsPaused(false);
  };

  const pauseSimulation = () => {
    setIsPaused(true);
  };

  const resumeSimulation = () => {
    setIsPaused(false);
  };

  const resetSimulation = () => {
    setIsRunning(false);
    setIsPaused(false);
    setActiveEvents([]);
    setEventLog([]);
    setSequenceIndex(0);
    setTotalRecovered(495000);
  };

  return (
    <RecoverySimulationContext.Provider value={{
      activeEvents,
      eventLog,
      totalRecovered,
      isRunning,
      isPaused,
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
    throw new Error('useSimulation must be used within a RecoverySimulationProvider');
  }
  return context;
};
