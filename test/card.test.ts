import { describe, expect, it } from 'vitest';
import { TefIPValidationError } from '../src/core/errors';
import { CardRequest } from '../src/models/card_request';
import { buildSubject, kBaseUrl } from '../testing/build_subject';
import { kCardRequestCases, kCardResponse, kPaymentCardRequest } from '../testing/mocks/card';

describe('CardRequest', () => {
  it('builds a payment order with defaults and no tPag', () => {
    expect(kPaymentCardRequest).toEqual({
      referenceId: 'P1',
      type: 'payment',
      payload: { amount: 150, installments: 1, installmentType: 'single' },
    });
  });

  it('refuses installments without tPag', () => {
    const build = () => CardRequest.payment({ referenceId: 'P1', payload: { amount: 1, installmentType: 'seller' } });
    expect(build).toThrow(TefIPValidationError);
  });

  it('refuses an amount with more than two decimals', () => {
    const build = () => CardRequest.payment({ referenceId: 'P1', payload: { amount: 1.005 } });
    expect(build).toThrow(TefIPValidationError);
  });

  it('copies the payload so later changes do not alter the order', () => {
    const content = [{ text: 'a' }];
    const request = CardRequest.printText({ referenceId: 'P1', content });
    content.push({ text: 'b' });
    expect(request.payload).toEqual({ content: [{ text: 'a' }] });
  });

  it.each(kCardRequestCases)('builds case %#', (request, type, payload) => {
    expect(request).toEqual({ referenceId: 'r', type, payload });
  });
});

describe('card resource', () => {
  it('posts the order and decodes dates', async () => {
    const { tefip, transport } = buildSubject();
    transport.replyJson(kCardResponse, 201);
    const card = await tefip.card.post(kPaymentCardRequest);
    expect(card.createdAt).toEqual(new Date(1704067200000));
    expect(card.lastAttempt?.finishedAt).toEqual(new Date(1704067201000));
    expect(transport.last).toMatchObject({ method: 'POST', url: `${kBaseUrl}/card` });
  });

  it.each([
    ['get', 'GET', ''],
    ['delete', 'DELETE', ''],
    ['complete', 'POST', '/complete'],
  ] as const)('%s percent-encodes the referenceId', async (method, verb, suffix) => {
    const { tefip, transport } = buildSubject();
    transport.replyJson(kCardResponse);
    await tefip.card[method]('Mesa 12/A');
    expect(transport.last).toMatchObject({ method: verb, url: `${kBaseUrl}/card/Mesa%2012%2FA${suffix}` });
  });

  it.each(['', '.', '..'])('refuses the referenceId %j', async (referenceId) => {
    const { tefip, transport } = buildSubject();
    await expect(tefip.card.get(referenceId)).rejects.toBeInstanceOf(TefIPValidationError);
    expect(transport.requests).toHaveLength(0);
  });
});
