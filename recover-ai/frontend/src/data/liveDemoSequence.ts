import type { Payment } from '../engine/types';

export const rawDemoSequence: Payment[] = [
  { id: 'pay_live_017', amount: 9200, method: 'UPI', timestamp: Date.now(), rawErrorCode: 'E_TIMEOUT', previousAttempts: 0 },
  { id: 'pay_live_018', amount: 15400, method: 'CARD', timestamp: Date.now(), rawErrorCode: 'E_FUNDS', previousAttempts: 1 },
  { id: 'pay_live_019', amount: 3500, method: 'UPI', timestamp: Date.now(), rawErrorCode: 'E_RISK', previousAttempts: 0 },
  { id: 'pay_live_020', amount: 48000, method: 'CARD', timestamp: Date.now(), rawErrorCode: 'E_DECLINE', previousAttempts: 0 },
  { id: 'pay_live_021', amount: 750, method: 'UPI', timestamp: Date.now(), rawErrorCode: 'E_TIMEOUT', previousAttempts: 3 },
  { id: 'pay_live_022', amount: 12000, method: 'CARD', timestamp: Date.now(), rawErrorCode: 'E_EXPIRED', previousAttempts: 0 },
  { id: 'pay_live_023', amount: 150000, method: 'UPI', timestamp: Date.now(), rawErrorCode: 'E_TIMEOUT', previousAttempts: 1 },
  { id: 'pay_live_024', amount: 5600, method: 'UPI', timestamp: Date.now(), rawErrorCode: 'E_OTP', previousAttempts: 0 },
  { id: 'pay_live_025', amount: 9800, method: 'CARD', timestamp: Date.now(), rawErrorCode: 'E_CONN_RESET', previousAttempts: 0 },
  { id: 'pay_live_026', amount: 2200, method: 'UPI', timestamp: Date.now(), rawErrorCode: 'E_BALANCE', previousAttempts: 2 },
];
