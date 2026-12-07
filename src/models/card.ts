import type { Answer } from './ask';
import type {
  TefIPCardAttemptOutcome,
  TefIPCardPaymentType,
  TefIPCardStatus,
  TefIPCardType,
  TefIPInstallmentType,
} from './enums';

export interface CardPaymentPayload {
  /** BRL, at most 2 decimals. */
  amount: number;
  /** Omit to let the operator choose on the terminal. */
  tPag?: TefIPCardPaymentType;
  installments?: number;
  installmentType?: TefIPInstallmentType;
  details?: Record<string, unknown>;
}

export interface CardChargeResult {
  transactionReferenceId: string;
  chargedTotal: number;
  groupCardIds?: string[];
  groupReferenceIds?: string[];
  nsu?: string | null;
  cAut?: string | null;
  tBand?: string | null;
  tPag?: string | null;
  acquirer?: string | null;
  installments?: number;
  installmentType?: TefIPInstallmentType;
}

export interface CardResult {
  charge?: CardChargeResult | null;
  reversal?: { transactionReferenceId: string; alreadyReversed?: boolean } | null;
  answers?: Answer[] | null;
  resolvedExternally?: boolean | null;
}

export interface CardLastAttempt {
  attemptId: string;
  outcome: TefIPCardAttemptOutcome;
  message?: string | null;
  finishedAt: Date | null;
}

export interface Card {
  id: string;
  referenceId: string;
  type: TefIPCardType;
  status: TefIPCardStatus;
  description?: string | null;
  amount?: number | null;
  createdAt: Date | null;
  updatedAt: Date | null;
  lastAttempt?: CardLastAttempt | null;
  result?: CardResult | null;
}
