import type {
  TefIPInstallmentType,
  TefIPTransactionOrigin,
  TefIPTransactionStatus,
  TefIPTransactionType,
} from './enums';

export interface TransactionRequest {
  /** Your identifier of the charge; required to query or reverse it later. */
  referenceId?: string;
  tPag: TefIPTransactionType;
  /** BRL, at most 2 decimals. */
  amount: number;
  installments?: number;
  installmentType?: TefIPInstallmentType;
  details?: Record<string, unknown>;
}

export interface TransactionResponse {
  nsu?: string | null;
  cnpj?: string | null;
  /** PIX transaction id. */
  txid?: string | null;
  /** Card authorization code. */
  cAut?: string | null;
  tBand?: string | null;
  tPag?: string | null;
  acquirer?: string | null;
  message?: string | null;
  details?: Record<string, unknown> | null;
}

/** A row of the transaction history. */
export interface Transaction {
  referenceId: string | null;
  /** Payment type by name, such as `credit` or `pix`. */
  type: string;
  transactionStatus: TefIPTransactionStatus;
  installmentType: TefIPInstallmentType;
  amount: number;
  installments: number;
  nsu: string | null;
  cnpj: string | null;
  cAut: string | null;
  tBand: string | null;
  tPag: string | null;
  txid: string | null;
  acquirer: string | null;
  createdAt: Date | null;
  updatedAt: Date | null;
  cancelledAt: Date | null;
  chargeOrigin: TefIPTransactionOrigin | null;
  chargeIdentification: string | null;
  reversalOrigin: TefIPTransactionOrigin | null;
  reversalIdentification: string | null;
  paymentDetails: Record<string, unknown> | null;
  reversalDetails: Record<string, unknown> | null;
}
