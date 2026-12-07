import { TefIPValidationError } from './errors';

const CALLER_NAME = /^[A-Za-z0-9 ._-]{1,64}$/;
const PLAIN_SEGMENT = /^[A-Za-z0-9\-._~!$&'()*+,;=:@]+$/;
const DOT_SEGMENTS = ['.', '..'];
const LONGEST_TIMER_MS = 2_147_483_647;

/** A longer or non numeric delay makes the timer fire at once, abandoning a request already sent. */
export function requireTimeLimit(timeoutMs: number): void {
  if (timeoutMs >= 1 && timeoutMs <= LONGEST_TIMER_MS) return;
  throw new TefIPValidationError(
    `timeoutMs must be from 1 to ${LONGEST_TIMER_MS}, or omitted to wait, got ${timeoutMs}`,
  );
}

export function requireInstallments(installments: number | undefined): void {
  if (installments === undefined || (Number.isInteger(installments) && installments >= 1)) return;
  throw new TefIPValidationError(`installments must be a whole number of 1 or more, got ${installments}`);
}

export function callerNameHeader(callerName: string | undefined): Record<string, string> {
  if (callerName === undefined) return {};
  if (CALLER_NAME.test(callerName)) return { 'X-Caller-Name': callerName };
  throw new TefIPValidationError(
    `callerName must be 1 to 64 characters of A-Z a-z 0-9 space . _ -, got ${JSON.stringify(callerName)}`,
  );
}

/**
 * For routes where the terminal reads the path as sent, without percent-decoding:
 * a value that would need encoding would never match what was stored.
 */
export function plainPathSegment(value: string, field: string): string {
  if (PLAIN_SEGMENT.test(value) && !DOT_SEGMENTS.includes(value)) return value;
  throw new TefIPValidationError(
    `${field} must be non-empty, without spaces, accents, / ? # or %, got ${JSON.stringify(value)}`,
  );
}

export function saleEntryId(value: string): string {
  if (value !== 'clear') return plainPathSegment(value, 'id');
  throw new TefIPValidationError('id must not be "clear": that path removes every entry of the sale');
}

/** For `/card` routes, where the terminal percent-decodes the referenceId. */
export function encodedPathSegment(value: string, field: string): string {
  if (value !== '' && !DOT_SEGMENTS.includes(value)) return encodeURIComponent(value);
  throw new TefIPValidationError(`${field} must be non-empty and not "." or "..", got ${JSON.stringify(value)}`);
}
