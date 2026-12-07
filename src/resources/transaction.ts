import type { RequestOptions } from '../core/abort';
import { toDate, toDetails } from '../core/decoders';
import { toChargeAmount } from '../core/money';
import type { TefIPRequester } from '../core/requester';
import { callerNameHeader, plainPathSegment, requireInstallments } from '../core/validation';
import type { Transaction, TransactionRequest, TransactionResponse } from '../models/transaction';

export interface MoneyOptions extends RequestOptions {
  /** Name of the caller stored with the transaction (`X-Caller-Name`). */
  callerName?: string;
}

export class TransactionResource {
  constructor(private readonly requester: TefIPRequester) {}

  /** Charges once. On an error with `outcomeUnknown`, never charge again before checking. */
  async post(request: TransactionRequest, options: MoneyOptions = {}): Promise<TransactionResponse> {
    const amount = toChargeAmount(request.amount, 'amount');
    if (request.referenceId !== undefined) plainPathSegment(request.referenceId, 'referenceId');
    requireInstallments(request.installments);
    return this.requester.json(
      {
        method: 'POST',
        path: '/transaction',
        headers: callerNameHeader(options.callerName),
        json: { installments: 1, installmentType: 'single', ...request, amount },
        movesMoney: true,
      },
      options,
      toTransactionResponse,
    );
  }

  async get(referenceId: string, options?: RequestOptions): Promise<Transaction> {
    const path = `/transaction/${plainPathSegment(referenceId, 'referenceId')}`;
    return this.requester.json({ method: 'GET', path }, options, toTransaction);
  }

  getAll(options?: RequestOptions): Promise<Transaction[]> {
    return this.requester.json({ method: 'GET', path: '/transaction' }, options, (payload) =>
      (payload as unknown[]).map(toTransaction),
    );
  }
}

export class ReversalResource {
  constructor(private readonly requester: TefIPRequester) {}

  /** Reverses a charge once. On an error with `outcomeUnknown`, check the terminal first. */
  async post(referenceId: string, options: MoneyOptions = {}): Promise<TransactionResponse> {
    return this.requester.json(
      {
        method: 'POST',
        path: `/transaction/${plainPathSegment(referenceId, 'referenceId')}/reversal`,
        headers: callerNameHeader(options.callerName),
        movesMoney: true,
      },
      options,
      toTransactionResponse,
    );
  }
}

/** Every terminal version sends `nsu`, even as `null`; a success without it did not come from a charge. */
function toTransactionResponse(payload: unknown): TransactionResponse {
  const isObject = typeof payload === 'object' && payload !== null && !Array.isArray(payload);
  if (isObject && 'nsu' in payload) return payload as TransactionResponse;
  const found = isObject ? `keys [${Object.keys(payload).join(', ')}]` : JSON.stringify(payload);
  throw new Error(`transaction response must be an object with nsu, got ${found}`);
}

function toTransaction(payload: unknown): Transaction {
  const row = payload as Record<string, unknown>;
  return {
    ...(row as unknown as Transaction),
    createdAt: toDate(row.createdAt),
    updatedAt: toDate(row.updatedAt),
    cancelledAt: toDate(row.cancelledAt),
    paymentDetails: toDetails(row.paymentDetails),
    reversalDetails: toDetails(row.reversalDetails),
  };
}
