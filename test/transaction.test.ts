import { describe, expect, it } from 'vitest';
import { TefIPRequestError, TefIPUnexpectedError, TefIPValidationError } from '../src/core/errors';
import { buildSubject, kBaseUrl, type Call } from '../testing/build_subject';
import { kBusyError, kRefusedError } from '../testing/mocks/device';
import {
  kNotATransactionBodies,
  kOldTerminalResponse,
  kTransactionRequest,
  kTransactionResponse,
  kTransactionRow,
  kTransactionRowWithTextDetails,
} from '../testing/mocks/transaction';

const moneyCalls: Array<[string, Call]> = [
  ['charge', (tefip) => tefip.transaction.post(kTransactionRequest)],
  ['reversal', (tefip) => tefip.reversal.post('PDV-1')],
];

describe('transaction.post', () => {
  it('posts the charge with defaults and the caller name header', async () => {
    const { tefip, transport } = buildSubject();
    transport.replyJson(kTransactionResponse);
    const response = await tefip.transaction.post(kTransactionRequest, { callerName: 'Caixa 1' });
    expect(response).toEqual(kTransactionResponse);
    expect(transport.last).toMatchObject({ method: 'POST', url: `${kBaseUrl}/transaction` });
    expect(transport.last.headers['X-Caller-Name']).toBe('Caixa 1');
    expect(transport.lastJson).toEqual({ ...kTransactionRequest, installments: 1, installmentType: 'single' });
  });

  it('refuses an amount with more than two decimals without calling the terminal', async () => {
    const { tefip, transport } = buildSubject();
    const pending = tefip.transaction.post({ ...kTransactionRequest, amount: 10.005 });
    await expect(pending).rejects.toBeInstanceOf(TefIPValidationError);
    expect(transport.requests).toHaveLength(0);
  });

  it.each(['PDV 1', 'a/b', ''])('refuses the referenceId %j that /transaction routes could not address', async (referenceId) => {
    const { tefip, transport } = buildSubject();
    const pending = tefip.transaction.post({ ...kTransactionRequest, referenceId });
    await expect(pending).rejects.toBeInstanceOf(TefIPValidationError);
    expect(transport.requests).toHaveLength(0);
  });

  it.each([0, -1, 1.5, Number.NaN])('refuses %s installments without calling the terminal', async (installments) => {
    const { tefip, transport } = buildSubject();
    const pending = tefip.transaction.post({ ...kTransactionRequest, installments });
    await expect(pending).rejects.toBeInstanceOf(TefIPValidationError);
    expect(transport.requests).toHaveLength(0);
  });

  it('accepts a charge without referenceId', async () => {
    const { tefip, transport } = buildSubject();
    transport.replyJson(kTransactionResponse);
    await tefip.transaction.post({ tPag: '17', amount: 1 });
    expect(transport.requests).toHaveLength(1);
  });

  it.each(['', 'a'.repeat(65), 'Caixa\n1', 'Balcão'])('refuses the caller name %j', async (callerName) => {
    const { tefip, transport } = buildSubject();
    const pending = tefip.transaction.post(kTransactionRequest, { callerName });
    await expect(pending).rejects.toBeInstanceOf(TefIPValidationError);
    expect(transport.requests).toHaveLength(0);
  });
});

describe.each(moneyCalls)('%s outcome', (_, call) => {
  it.each([408, 500, 502, 504])('is unknown on %s', async (status) => {
    const { tefip, transport } = buildSubject();
    transport.replyText('x', status);
    await expect(call(tefip)).rejects.toMatchObject({ outcomeUnknown: true });
    expect(transport.requests).toHaveLength(1);
  });

  it.each([400, 401, 403])('is known on %s', async (status) => {
    const { tefip, transport } = buildSubject();
    transport.replyJson(kRefusedError, status);
    await expect(call(tefip)).rejects.toMatchObject({ outcomeUnknown: false });
  });

  it('is known on a 503 sent by the terminal', async () => {
    const { tefip, transport } = buildSubject();
    transport.replyJson(kBusyError, 503);
    await expect(call(tefip)).rejects.toMatchObject({ outcomeUnknown: false });
  });

  it.each(['Service Unavailable', '', '{"message":"x"}'])('is unknown on a 503 from a proxy: %j', async (body) => {
    const { tefip, transport } = buildSubject();
    transport.replyText(body, 503);
    await expect(call(tefip)).rejects.toMatchObject({ outcomeUnknown: true });
  });

  it('is unknown when the connection drops', async () => {
    const { tefip, transport } = buildSubject();
    transport.fail(new Error('socket hang up'));
    const error = await call(tefip).catch((reason: unknown) => reason);
    expect(error).toBeInstanceOf(TefIPRequestError);
    expect(error).toMatchObject({ outcomeUnknown: true });
  });

  it('ignores the configured timeoutMs', async () => {
    const { tefip, transport } = buildSubject({ timeoutMs: 5 });
    transport.replyJson(kTransactionResponse);
    await call(tefip);
    expect(transport.last.signal).toBeUndefined();
  });

  it('is unknown when the approved response is unreadable', async () => {
    const { tefip, transport } = buildSubject();
    transport.replyText('{"nsu":');
    const error = await call(tefip).catch((reason: unknown) => reason);
    expect(error).toBeInstanceOf(TefIPUnexpectedError);
    expect(error).toMatchObject({ outcomeUnknown: true });
  });
});

describe.each(moneyCalls)('%s success response', (_, call) => {
  it.each(kNotATransactionBodies)('leaves the outcome unknown when it is %s', async (body) => {
    const { tefip, transport } = buildSubject();
    transport.replyText(body);
    const error = await call(tefip).catch((reason: unknown) => reason);
    expect(error).toBeInstanceOf(TefIPUnexpectedError);
    expect(error).toMatchObject({ outcomeUnknown: true });
    expect(transport.requests).toHaveLength(1);
  });

  it('is accepted from an older terminal that sends fewer fields', async () => {
    const { tefip, transport } = buildSubject();
    transport.replyJson(kOldTerminalResponse);
    await expect(call(tefip)).resolves.toEqual(kOldTerminalResponse);
  });
});

describe('time limit', () => {
  it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY, 2147483648])(
    'refuses a timeoutMs of %s before sending the charge',
    async (timeoutMs) => {
      const { tefip, transport } = buildSubject();
      const pending = tefip.transaction.post(kTransactionRequest, { timeoutMs });
      await expect(pending).rejects.toBeInstanceOf(TefIPValidationError);
      expect(transport.requests).toHaveLength(0);
    },
  );

  it('refuses an unusable configured timeoutMs on a query', async () => {
    const { tefip, transport } = buildSubject({ timeoutMs: 0 });
    await expect(tefip.status.get()).rejects.toBeInstanceOf(TefIPValidationError);
    expect(transport.requests).toHaveLength(0);
  });

  it('accepts the longest timeoutMs a timer can hold', async () => {
    const { tefip, transport } = buildSubject();
    transport.replyJson(kTransactionResponse);
    await tefip.transaction.post(kTransactionRequest, { timeoutMs: 2147483647 });
    expect(transport.requests).toHaveLength(1);
  });
});

describe('per call timeout', () => {
  it.each<[string, Call]>([
    ['charge', (tefip) => tefip.transaction.post(kTransactionRequest, { timeoutMs: 5 })],
    ['reversal', (tefip) => tefip.reversal.post('PDV-1', { timeoutMs: 5 })],
  ])('leaves the %s outcome unknown when it expires', async (_, call) => {
    const { tefip, transport } = buildSubject();
    transport.hang();
    await expect(call(tefip)).rejects.toMatchObject({ statusCode: -1, outcomeUnknown: true });
  });
});

describe('reversal.post', () => {
  it('posts to the reversal path with the caller name', async () => {
    const { tefip, transport } = buildSubject();
    transport.replyJson(kTransactionResponse);
    await tefip.reversal.post('PDV-1', { callerName: 'Caixa 1' });
    expect(transport.last).toMatchObject({ method: 'POST', url: `${kBaseUrl}/transaction/PDV-1/reversal` });
    expect(transport.last.headers['X-Caller-Name']).toBe('Caixa 1');
  });
});

describe('transaction queries', () => {
  it('lists transactions with Unix dates and decoded details', async () => {
    const { tefip, transport } = buildSubject();
    transport.replyJson([kTransactionRow]);
    const [first] = await tefip.transaction.getAll();
    expect(first?.createdAt).toEqual(new Date(1704067200000));
    expect(first?.cancelledAt).toBeNull();
    expect(first?.paymentDetails).toEqual({ a: 1 });
    expect(first?.reversalDetails).toBeNull();
  });

  it('decodes details sent as a JSON string', async () => {
    const { tefip, transport } = buildSubject();
    transport.replyJson(kTransactionRowWithTextDetails);
    await expect(tefip.transaction.get('PDV-1')).resolves.toMatchObject({ paymentDetails: { a: 1 } });
  });

  it('gets one transaction by referenceId', async () => {
    const { tefip, transport } = buildSubject();
    transport.replyJson(kTransactionRow);
    await tefip.transaction.get('PDV-1');
    expect(transport.last.url).toBe(`${kBaseUrl}/transaction/PDV-1`);
  });

  it.each(['', 'PDV 1', 'a/b', 'a?b', 'a#b', 'a%b', '.', '..'])('refuses the referenceId %j', async (referenceId) => {
    const { tefip, transport } = buildSubject();
    await expect(tefip.transaction.get(referenceId)).rejects.toBeInstanceOf(TefIPValidationError);
    await expect(tefip.reversal.post(referenceId)).rejects.toBeInstanceOf(TefIPValidationError);
    expect(transport.requests).toHaveLength(0);
  });
});
