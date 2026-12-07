import { TefIPValidationError } from './errors';

const LARGEST_AMOUNT = 1e15;

interface CentParts {
  cents: bigint;
  /** What is left after the cents, in millionths of a cent. */
  rest: number;
}

/** Accepts an amount to be charged only when it is positive and has at most two decimals. */
export function toChargeAmount(value: number, field: string): number {
  const { cents, rest } = splitCents(value, field);
  if (value > 0 && cents > 0n && rest === 0) return Number(cents) / 100;
  throw new TefIPValidationError(`${field} must be a positive BRL amount with at most 2 decimals, got ${value}`);
}

function splitCents(value: number, field: string): CentParts {
  if (!Number.isFinite(value) || Math.abs(value) >= LARGEST_AMOUNT) {
    throw new TefIPValidationError(`${field} must be a finite BRL amount below ${LARGEST_AMOUNT}, got ${value}`);
  }
  const [integer, fraction = ''] = Math.abs(value).toFixed(8).split('.');
  return { cents: BigInt(`${integer}${fraction.slice(0, 2)}`), rest: Number(fraction.slice(2)) };
}
