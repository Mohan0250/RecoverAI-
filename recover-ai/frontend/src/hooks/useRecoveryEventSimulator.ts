import { useState, useEffect, useCallback } from 'react';
import type { PipelineEvent, PipelineStage } from '../types/pipeline';

const STAGE_DURATION_MS = 1500; // time spent at each node

export interface LogEntry {
  id: string;
  time: number;
  paymentId: string;
  message: string;
}

export function useRecoveryEventSimulator(enabled: boolean = true) {
  const [activeEvents, setActiveEvents] = useState<PipelineEvent[]>([]);
  const [eventLog, setEventLog] = useState<LogEntry[]>([]);
  const [totalRecovered, setTotalRecovered] = useState(495000);

  const addLog = (paymentId: string, message: string) => {
    setEventLog(prev => [
      { id: Math.random().toString(36).slice(2), time: Date.now(), paymentId, message },
      ...prev
    ].slice(0, 50));
  };

  const addEvent = useCallback(() => {
    const isRiskBlocked = Math.random() < 0.1; // 10% chance of block
    const isNotify = Math.random() < 0.2;
    const isAlternative = Math.random() < 0.2 && !isNotify;
    
    let branch: 'RETRY' | 'NOTIFY' | 'ALTERNATIVE' = 'RETRY';
    let outcomeStatus: 'RECOVERED' | 'NOT_RECOVERED' | 'BLOCKED' | 'SCHEDULED' = 'RECOVERED';
    let cause = 'Bank timeout';
    let action = 'Retry in 5 minutes';

    if (isRiskBlocked) {
      outcomeStatus = 'BLOCKED';
      cause = 'Risk block';
      action = 'Do not retry';
    } else if (isNotify) {
      branch = 'NOTIFY';
      cause = 'Insufficient funds';
      action = 'Notify customer';
      outcomeStatus = 'NOT_RECOVERED'; // or scheduled
    } else if (isAlternative) {
      branch = 'ALTERNATIVE';
      cause = 'Issuer decline';
      action = 'Suggest UPI';
    }

    if (!isRiskBlocked && branch === 'RETRY') {
      outcomeStatus = Math.random() > 0.8 ? 'NOT_RECOVERED' : 'RECOVERED';
    }

    const newEvent: PipelineEvent = {
      id: `pay_demo_${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
      amount: Math.floor(Math.random() * 15000) + 500,
      rootCause: cause,
      recoveryProbability: isRiskBlocked ? 12 : Math.floor(Math.random() * 40) + 50,
      recommendedAction: action,
      branch,
      outcomeStatus,
      currentStage: 'WEBHOOK',
      startTime: Date.now(),
      stageProgress: 0,
      isBlockedByRisk: isRiskBlocked
    };
    
    setActiveEvents(prev => [...prev, newEvent]);
  }, []);

  useEffect(() => {
    if (!enabled) return;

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
                 setTotalRecovered(prev => prev + event.amount);
             }
             if (msg) addLog(event.id, msg);
          }

          return { ...event, currentStage: stage };
        }).filter(event => (Date.now() - event.startTime) < (STAGE_DURATION_MS * 9)); 
      });
    }, 100);

    return () => clearInterval(interval);
  }, [enabled]);

  // Inject new events randomly
  useEffect(() => {
    if (!enabled) return;
    const interval = setInterval(() => {
      setActiveEvents(current => {
        // Only add if we have fewer than 3 events
        if (current.length >= 3) return current;
        if (Math.random() > 0.3) {
          // Add event synchronously within the setState to guarantee accurate count
          const isRiskBlocked = Math.random() < 0.1;
          const isNotify = Math.random() < 0.2;
          const isAlternative = Math.random() < 0.2 && !isNotify;
          
          let branch: 'RETRY' | 'NOTIFY' | 'ALTERNATIVE' = 'RETRY';
          let outcomeStatus: 'RECOVERED' | 'NOT_RECOVERED' | 'BLOCKED' | 'SCHEDULED' = 'RECOVERED';
          let cause = 'Bank timeout';
          let action = 'Retry in 5 minutes';

          if (isRiskBlocked) {
            outcomeStatus = 'BLOCKED';
            cause = 'Risk block';
            action = 'Do not retry';
          } else if (isNotify) {
            branch = 'NOTIFY';
            cause = 'Insufficient funds';
            action = 'Notify customer';
            outcomeStatus = 'NOT_RECOVERED';
          } else if (isAlternative) {
            branch = 'ALTERNATIVE';
            cause = 'Issuer decline';
            action = 'Suggest UPI';
          }

          if (!isRiskBlocked && branch === 'RETRY') {
            outcomeStatus = Math.random() > 0.8 ? 'NOT_RECOVERED' : 'RECOVERED';
          }

          const newEvent: PipelineEvent = {
            id: `pay_demo_${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
            amount: Math.floor(Math.random() * 15000) + 500,
            rootCause: cause,
            recoveryProbability: isRiskBlocked ? 12 : Math.floor(Math.random() * 40) + 50,
            recommendedAction: action,
            branch,
            outcomeStatus,
            currentStage: 'WEBHOOK',
            startTime: Date.now(),
            stageProgress: 0,
            isBlockedByRisk: isRiskBlocked
          };
          return [...current, newEvent];
        }
        return current;
      });
    }, 2500);
    return () => clearInterval(interval);
  }, [enabled]);

  return { activeEvents, eventLog, totalRecovered, triggerEvent: addEvent };
}
