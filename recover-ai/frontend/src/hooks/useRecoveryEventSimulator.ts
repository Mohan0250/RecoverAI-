import { useSimulation } from '../context/RecoverySimulationContext';
export type { LogEntry } from '../context/RecoverySimulationContext';

// We just proxy the global context so existing imports keep working without massive refactor
export function useRecoveryEventSimulator(_enabled?: boolean) {
  const sim = useSimulation();
  // We ignore local 'enabled' since it's globally controlled now, 
  // but if needed we could trigger startSimulation() based on it.
  // Actually, to prevent pages from aggressively overriding the global state just by mounting:
  return { 
    activeEvents: sim.activeEvents, 
    eventLog: sim.eventLog, 
    totalRecovered: sim.globalMetrics.totalRecoveredAmount, 
    dynamicStats: sim.globalMetrics,
    triggerEvent: () => {} // Deprecated, simulation handles its own events now
  };
}
