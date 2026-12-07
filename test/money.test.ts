import { describe, expect, it } from 'vitest';
import { TefIPValidationError } from '../src/core/errors';
import { roundAbnt, toChargeAmount } from '../src/core/money';

describe('roundAbnt', () => {
  it.each([
    [2.665, 2.66],
    [2.675, 2.68],
    [1.125, 1.12],
    [0.125, 0.12],
    [2.6651, 2.67],
    [2.664, 2.66],
    [-2.665, -2.66],
    [0.1 + 0.2, 0.3],
    [123456789.125, 123456789.12],
    [10, 10],
    [0, 0],
  ])('rounds %s to %s like the server', (value, expected) => {
    expect(roundAbnt(value)).toBe(expected);
  });

  it.each([Number.NaN, Number.POSITIVE_INFINITY, 1e21])('throws TefIPValidationError for %s', (value) => {
    expect(() => roundAbnt(value)).toThrow(TefIPValidationError);
  });
});

describe('toChargeAmount', () => {
  it.each([
    [10.15, 10.15],
    [0.1 + 0.2, 0.3],
    [123456789.12, 123456789.12],
    [0.01, 0.01],
  ])('returns %s as %s', (value, expected) => {
    expect(toChargeAmount(value, 'amount')).toBe(expected);
  });

  it.each([2.665, 10.001, 0, -1, Number.NaN, Number.POSITIVE_INFINITY, 0.000000001])(
    'throws TefIPValidationError for %s',
    (value) => {
      expect(() => toChargeAmount(value, 'amount')).toThrow(TefIPValidationError);
    },
  );

  it('names the field and the received value in the message', () => {
    expect(() => toChargeAmount(10.001, 'payload.amount')).toThrow(/payload\.amount.*10\.001/);
  });
});
