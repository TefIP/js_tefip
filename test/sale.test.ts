import { describe, expect, it } from 'vitest';
import { TefIPValidationError } from '../src/core/errors';
import { buildSubject, kBaseUrl, type Call } from '../testing/build_subject';
import { kSaleEntry, kSaleItem, kSalePayment, kSaleResult, kSaleStart, kSaleUpdate } from '../testing/mocks/sale';

const routes: Array<[string, string, unknown, Call]> = [
  ['GET', '/sale', undefined, (t) => t.sale.get()],
  ['POST', '/sale', kSaleStart, (t) => t.sale.post(kSaleStart)],
  ['PATCH', '/sale', kSaleUpdate, (t) => t.sale.patch(kSaleUpdate)],
  ['DELETE', '/sale/clear', undefined, (t) => t.sale.clear()],
  ['POST', '/sale/item', kSaleItem, (t) => t.saleItem.post(kSaleItem)],
  ['PATCH', '/sale/item/X', kSaleItem, (t) => t.saleItem.patch('X', kSaleItem)],
  ['DELETE', '/sale/item/X', undefined, (t) => t.saleItem.delete('X')],
  ['POST', '/sale/item/X/cancel', undefined, (t) => t.saleItem.cancel('X')],
  ['DELETE', '/sale/item/clear', undefined, (t) => t.saleItem.clear()],
  ['POST', '/sale/payment', kSalePayment, (t) => t.salePayment.post(kSalePayment)],
  ['PATCH', '/sale/payment/X', kSalePayment, (t) => t.salePayment.patch('X', kSalePayment)],
  ['DELETE', '/sale/payment/X', undefined, (t) => t.salePayment.delete('X')],
  ['DELETE', '/sale/payment/clear', undefined, (t) => t.salePayment.clear()],
  ['POST', '/sale/discount', kSaleEntry, (t) => t.saleDiscount.post(kSaleEntry)],
  ['PATCH', '/sale/discount/X', kSaleEntry, (t) => t.saleDiscount.patch('X', kSaleEntry)],
  ['DELETE', '/sale/discount/X', undefined, (t) => t.saleDiscount.delete('X')],
  ['DELETE', '/sale/discount/clear', undefined, (t) => t.saleDiscount.clear()],
  ['POST', '/sale/addition', kSaleEntry, (t) => t.saleAddition.post(kSaleEntry)],
  ['PATCH', '/sale/addition/X', kSaleEntry, (t) => t.saleAddition.patch('X', kSaleEntry)],
  ['DELETE', '/sale/addition/X', undefined, (t) => t.saleAddition.delete('X')],
  ['DELETE', '/sale/addition/clear', undefined, (t) => t.saleAddition.clear()],
  ['POST', '/sale/finalize', undefined, (t) => t.saleFinalize.post()],
  ['POST', '/sale/cancel', kSaleResult, (t) => t.saleCancel.post(kSaleResult)],
];

const unsafeIds: Call[] = [
  (t) => t.saleItem.delete('clear'),
  (t) => t.salePayment.delete('clear'),
  (t) => t.saleDiscount.delete('clear'),
  (t) => t.saleAddition.delete('clear'),
  (t) => t.saleItem.delete(''),
  (t) => t.saleItem.cancel('a b'),
  (t) => t.saleItem.patch('a/b', kSaleItem),
];

describe('sale resources', () => {
  it.each(routes)('sends %s %s', async (method, path, body, call) => {
    const { tefip, transport } = buildSubject();
    transport.replyJson({});
    await call(tefip);
    expect(transport.last).toMatchObject({ method, url: `${kBaseUrl}${path}` });
    expect(transport.last.body === undefined ? undefined : transport.lastJson).toEqual(body);
  });

  it.each(unsafeIds)('refuses an id that would reach the wrong route %#', async (call) => {
    const { tefip, transport } = buildSubject();
    await expect(call(tefip)).rejects.toBeInstanceOf(TefIPValidationError);
    expect(transport.requests).toHaveLength(0);
  });
});
