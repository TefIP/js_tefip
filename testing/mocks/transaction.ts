import type { TransactionRequest, TransactionResponse } from '../../src/models/transaction';

export const kTransactionRequest: TransactionRequest = { referenceId: 'PDV-1', tPag: '17', amount: 10.5 };

export const kTransactionResponse: TransactionResponse = {
  nsu: '123456',
  cnpj: '12345678000199',
  txid: 'abc',
  cAut: null,
  tBand: null,
  tPag: '17',
  acquirer: 'stone',
  details: null,
};

export const kTransactionRow = {
  referenceId: 'PDV-1',
  type: 'pix',
  transactionStatus: 'paid',
  installmentType: 'single',
  amount: 10.5,
  installments: 1,
  createdAt: 1704067200,
  updatedAt: 1704067200,
  cancelledAt: null,
  nsu: '123456',
  cnpj: '12345678000199',
  cAut: null,
  tBand: null,
  tPag: '17',
  txid: 'abc',
  acquirer: 'stone',
  chargeOrigin: 'api',
  chargeIdentification: 'Caixa 1',
  reversalOrigin: null,
  reversalIdentification: null,
  paymentDetails: { a: 1 },
  reversalDetails: null,
};

export const kTransactionRowWithTextDetails = { ...kTransactionRow, paymentDetails: '{"a":1}' };

export const kNotATransactionBodies = ['null', '[]', '"ok"', '1', '{}', '{"message":"erro do gateway"}'];

export const kOldTerminalResponse = { nsu: null, message: null, details: null };
