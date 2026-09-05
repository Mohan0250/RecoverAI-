import type { BasePayment, FailureClassification, RootCause } from '../types/recovery';

export const classifyFailure = (payment: BasePayment): FailureClassification => {
  let rootCause: RootCause;
  let confidence: 'LOW' | 'MEDIUM' | 'HIGH' = 'HIGH';

  switch (payment.failureReason) {
    case 'E_TIMEOUT':
    case 'E_BANK_UNREACHABLE':
      rootCause = 'BANK_TIMEOUT';
      break;
    case 'E_NETWORK':
    case 'E_CONN_RESET':
      rootCause = 'NETWORK_TIMEOUT';
      break;
    case 'E_FUNDS':
    case 'E_BALANCE':
      rootCause = 'INSUFFICIENT_FUNDS';
      break;
    case 'E_DECLINE':
    case 'E_DO_NOT_HONOR':
      rootCause = 'ISSUER_DECLINE';
      break;
    case 'E_RISK':
    case 'E_FRAUD':
      rootCause = 'RISK_BLOCK';
      break;
    case 'E_EXPIRED':
      rootCause = 'CARD_EXPIRED';
      break;
    case 'E_OTP':
      rootCause = 'OTP_FAILURE';
      break;
    default:
      rootCause = 'BANK_TIMEOUT';
      confidence = 'LOW';
  }

  return { rootCause, confidence };
};
