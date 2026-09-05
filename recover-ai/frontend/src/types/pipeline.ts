export type PipelineStage = 
  | 'WEBHOOK'
  | 'CLASSIFIER'
  | 'PREDICTOR'
  | 'AGENT'
  | 'RISK_GUARD'
  | 'BRANCH'
  | 'OUTCOME'
  | 'DASHBOARD';

export type BranchDecision = 'RETRY' | 'NOTIFY' | 'ALTERNATIVE';
export type OutcomeStatus = 'RECOVERED' | 'NOT_RECOVERED' | 'BLOCKED' | 'SCHEDULED' | 'NOTIFIED';

export interface PipelineEvent {
  id: string; // The token / event ID (e.g. pay_demo_001)
  amount: number;
  rootCause: string;
  recoveryProbability: number;
  recommendedAction: string;
  branch: BranchDecision;
  outcomeStatus: OutcomeStatus;
  
  // Pipeline tracking
  currentStage: PipelineStage;
  startTime: number;
  stageProgress: number; // 0 to 1
  isBlockedByRisk: boolean;
}
