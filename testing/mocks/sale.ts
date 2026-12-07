import type { SaleEntry, SaleItem, SalePayment } from '../../src/models/sale';

export const kSaleItem: SaleItem = { id: 'X', code: '1', description: 'x', quantity: 1, unitPrice: 2, total: 2 };

export const kSaleEntry: SaleEntry = { id: 'X', value: 1 };

export const kSalePayment: SalePayment = { id: 'X', tPag: '17', value: 1 };

export const kSaleStart = { customerName: 'a' };

export const kSaleUpdate = { total: 1 };

export const kSaleResult = { message: 'x' };
